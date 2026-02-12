"""
Main BarLine API FastAPI app. This is the entry point for the backend. 

Defines all HTTP endpoints that the frontend will call. 
- Get list of bars
- Get details of a specific bar
- Submit wait time reports
- Vote on reports for accuracy

The API automatically uses in-memory storage by default. 
Can be switched to DynamoDB via environment variable.
"""

from fastapi import FastAPI, HTTPException, Query
from backend.storage.dynamo_client import DynamoClient
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Optional
from dotenv import load_dotenv
from datetime import datetime, timedelta
from uuid import uuid4

from backend.models import (
    BarsListResponse, 
    Bar,
    BarDetail, 
    WaitTimeReport, 
    WaitTimeReportRequest, 
    WaitTimeReportResponse
)

# Load env variables from .env file
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="BarLine API",
    description="API for submitting and retrieving bar wait time reports",
    version="1.0.0"
)

# Configure CORS to allow frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify allowed origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize a Dynamo client
dynamo_client = DynamoClient()

# ── Helper Functions ────────────────────────────────────────────────

def convert_s3_uri_to_url(s3_uri: str) -> str:
    """
    Convert S3 URI to public HTTPS URL.
    
    Example:
        s3://barline-images/acs.jpg 
        -> https://barline-images.s3.amazonaws.com/acs.jpg
    """
    if not s3_uri or not s3_uri.startswith("s3://"):
        return s3_uri
    
    # Parse s3://bucket/key
    parts = s3_uri.replace("s3://", "").split("/", 1)
    bucket = parts[0]
    key = parts[1] if len(parts) > 1 else ""
    
    return f"https://{bucket}.s3.amazonaws.com/{key}"

# ── Endpoints ───────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
def health_check():
    """Health check endpoint to verify API is running."""
    return {"status": "ok", "message": "BarLine API is running!"}

@app.get("/bars", response_model=BarsListResponse, tags=["Bars"])
def get_bars():
    """Get a list of all bars."""

    try:
        filter_expression = "sk = :sk"
        expression_attribute_values = {":sk": "META"}

        # Scan the table for items with sk = "META" to get all bar metadata
        items = dynamo_client.scan(
            filter_expression=filter_expression,
            expression_attribute_values=expression_attribute_values
        )

        # Convert to Bar items
        bar_details = []
        for item in items:
            # Get wait times for this bar
            wait_times = get_recent_wait_times(item["bar_id"])

            bar_detail = BarDetail(
                bar_id=item["bar_id"],
                name=item["name"],
                city=item["city"],
                state=item["state"],
                address=item["address"],
                zip_code=item["zip_code"],
                image_url=convert_s3_uri_to_url(item["image_url"]),
                current_wait_time=calculate_average_wait_time(wait_times),
                report_count=len(wait_times),
                last_updated=get_last_updated(wait_times)
            )

            # Append bar item to the list
            bar_details.append(bar_detail)

        return BarsListResponse(bars=bar_details, total_count=len(bar_details))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching bars: {e}")    


@app.get("/bars/{bar_id}", response_model=BarDetail, tags=["Bars"])
def get_bar_details(bar_id: str):
    """
    Get detailed information about a specific bar including current wait time.
    """
    try:
        # Get bar metadata
        bar_item = dynamo_client.get_item(
            key={
                "pk": f"BAR#{bar_id}",
                "sk": "META"
            }
        )
        
        if not bar_item:
            raise HTTPException(status_code=404, detail=f"Bar '{bar_id}' not found")
        
        # Get recent wait times
        wait_times = get_recent_wait_times(bar_id)
        
        return BarDetail(
            bar_id=bar_item['bar_id'],
            name=bar_item['name'],
            city=bar_item['city'],
            state=bar_item['state'],
            address=bar_item['address'],
            zip_code=bar_item['zip_code'],
            image_url=convert_s3_uri_to_url(bar_item['image_url']),
            current_wait_time=calculate_average_wait_time(wait_times),
            report_count=len(wait_times),
            last_updated=get_last_updated(wait_times)
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching bar details: {str(e)}")
    
@app.post("/bars/{bar_id}/report", response_model=WaitTimeReportResponse, tags=["Reports"])
def submit_wait_time_report(bar_id: str, report: WaitTimeReportRequest):
    """Submit a wait time report for a bar."""
    try:
        # Verify bar exists
        bar_item = dynamo_client.get_item(
            key={"pk": f"BAR#{bar_id}", "sk": "META"}
        )
        
        if not bar_item:
            raise HTTPException(status_code=404, detail=f"Bar '{bar_id}' not found")
        
        # Create report with unique ID and timestamp
        report_id = str(uuid4())
        timestamp = datetime.utcnow().isoformat()
        
        # Store in DynamoDB
        report_item = {
            "pk": f"BAR#{bar_id}",
            "sk": f"REPORT#{report_id}",
            "report_id": report_id,
            "bar_id": bar_id,
            "wait_time_minutes": report.wait_time_minutes,
            "timestamp": timestamp,
            "accuracy_votes": 0
        }
        
        dynamo_client.put_item(report_item)
        
        return WaitTimeReportResponse(
            report_id=report_id,
            bar_id=bar_id,
            wait_time_minutes=report.wait_time_minutes,
            timestamp=datetime.fromisoformat(timestamp),
            accuracy_votes=0
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error submitting report: {str(e)}")
    
@app.get("/bars/{bar_id}/reports", response_model=List[WaitTimeReportResponse], tags=["Reports"])
def get_bar_reports(bar_id: str):
    """Get recent wait time reports for a specific bar."""
    try:
        reports = get_recent_wait_times(bar_id)
        
        return [
            WaitTimeReportResponse(
                report_id=report.get('report_id'),
                bar_id=report.get('bar_id'),
                wait_time_minutes=report.get('wait_time_minutes'),
                timestamp=datetime.fromisoformat(report.get('timestamp')),
                accuracy_votes=report.get('accuracy_votes', 0)
            )
            for report in reports
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching reports: {str(e)}")

def get_recent_wait_times(bar_id: str) -> List[dict]:
    try:
        cutoff_time = (datetime.utcnow() - timedelta(hours=1)).isoformat()  # Get wait times from the last hour

        items = dynamo_client.query(
            key_condition_expression="pk = :pk AND begins_with(sk, :sk_prefix)",
            expression_attribute_values={
                ":pk": f"BAR#{bar_id}",
                ":sk_prefix": "REPORT#"
            },
        )

        # Filter reports to only include those within the last hour
        recent_reports = [
            item for item in items
            if item["timestamp"] >= cutoff_time
        ]

        return recent_reports
    except Exception as e:
        print(f"Error fetching wait times for bar {bar_id}: {e}")
        return []
    
def calculate_average_wait_time(wait_times: List[dict]) -> Optional[int]:
    """
    Calculate average wait time from a list of reports.
    """
    if not wait_times:
        return None
    
    total = sum(int(report.get('wait_time_minutes', 0)) for report in wait_times)
    return round(total / len(wait_times))

def get_last_updated(wait_times: List[dict]) -> Optional[datetime]:
    """
    Get the most recent timestamp from wait time reports.
    """
    if not wait_times:
        return None
    
    timestamps = [
        datetime.fromisoformat(report['timestamp']) 
        for report in wait_times 
        if 'timestamp' in report
    ]
    
    return max(timestamps) if timestamps else None
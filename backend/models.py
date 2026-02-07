"""
BarLine Data Models.

File defines the shape of data using Pydantic models. 
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from uuid import uuid4


# ============================================================================
# BAR MODELS
# ============================================================================

class Bar(BaseModel):
    """Core bar information from seed data."""
    bar_id: str
    name: str
    city: str
    state: str
    address: str
    zip_code: str
    image_url: str
    
    class Config:
        json_schema_extra = {
            "example": {
                "bar_id": "acs-bar-and-grill",
                "name": "ACs Bar and Grill",
                "city": "Charleston",
                "state": "South Carolina",
                "address": "467 King Street",
                "zip_code": "29403",
                "image_url": "s3://barline-images/acs.jpg"
            }
        }


class BarDetail(Bar):
    """Extended bar information with aggregated wait time data."""
    current_wait_time: Optional[int] = Field(None, description="Average wait time in minutes")
    report_count: int = Field(0, description="Total number of reports for this bar")
    last_updated: Optional[datetime] = Field(None, description="Timestamp of most recent report")


# ============================================================================
# WAIT TIME REPORT MODELS
# ============================================================================

class WaitTimeReportRequest(BaseModel):
    """Request model for submitting a new wait time report."""
    bar_id: str
    wait_time_minutes: int = Field(gt=0, description="Wait time in minutes (must be positive)")
    #user_id: Optional[str] = Field(None, description="Optional user identifier") For future use, not currently implemented
    
    class Config:
        json_schema_extra = {
            "example": {
                "bar_id": "acs-bar-and-grill",
                "wait_time_minutes": 25,
                #"user_id": "user123" see above, not currently implemented
            }
        }


class WaitTimeReport(WaitTimeReportRequest):
    """Complete wait time report with metadata."""
    report_id: str = Field(default_factory=lambda: str(uuid4()), description="Unique report identifier")
    timestamp: datetime = Field(default_factory=datetime.utcnow, description="When the report was submitted")
    accuracy_votes: int = Field(0, description="Number of accuracy votes")
    
    class Config:
        json_schema_extra = {
            "example": {
                "report_id": "550e8400-e29b-41d4-a716-446655440000",
                "bar_id": "acs-bar-and-grill",
                "wait_time_minutes": 25,
                "user_id": "user123",
                "timestamp": "2026-02-07T15:30:00",
                "accuracy_votes": 3
            }
        }


class WaitTimeReportResponse(WaitTimeReport):
    """Response model for wait time reports."""
    pass


# ============================================================================
# VOTE MODELS Not implemented yet
# ============================================================================

# class VoteRequest(BaseModel):
#     """Request model for voting on report accuracy."""
#     report_id: str
#     is_accurate: bool = Field(description="True if voting the report is accurate")
#     user_id: Optional[str] = Field(None, description="Optional user identifier")
    
#     class Config:
#         json_schema_extra = {
#             "example": {
#                 "report_id": "550e8400-e29b-41d4-a716-446655440000",
#                 "is_accurate": True,
#                 "user_id": "user456"
#             }
#         }


# class VoteResponse(BaseModel):
#     """Response after voting on a report."""
#     report_id: str
#     accuracy_votes: int = Field(description="Updated accuracy vote count")
#     message: str = Field(description="Confirmation message")


# ============================================================================
# LIST RESPONSE MODELS
# ============================================================================

class BarsListResponse(BaseModel):
    """Response model for list of bars."""
    bars: List[BarDetail]
    total_count: int = Field(description="Total number of bars")
    
    class Config:
        json_schema_extra = {
            "example": {
                "bars": [
                    {
                        "bar_id": "acs-bar-and-grill",
                        "name": "ACs Bar and Grill",
                        "city": "Charleston",
                        "state": "South Carolina",
                        "address": "467 King Street",
                        "zip_code": "29403",
                        "image_url": "s3://barline-images/acs.jpg",
                        "current_wait_time": 25,
                        "report_count": 5,
                        "last_updated": "2026-02-07T15:30:00"
                    }
                ],
                "total_count": 1
            }
        }


class ErrorResponse(BaseModel):
    """Standard error response model."""
    detail: str = Field(description="Error message")
    status_code: int = Field(description="HTTP status code")
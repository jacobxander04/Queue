"""
Loads Charleston bars from data/bars.json and seeds them into the storage backend.

Requirements:
- STORAGE_MODE=dynamo in .env
- Valid AWS credentials configured in environment variables or AWS config file
- DynamoDB table created with correct schema
"""

import json
import sys
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Add backend to path to import DynamoClient
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from backend.storage.dynamo_client import DynamoClient


def load_bars_data(filepath: str) -> list:
    """Load bars data from JSON file."""
    with open(filepath, 'r') as f:
        data = json.load(f)
    return data.get('bars', [])

def format_bar_for_dynamo(bar: dict) -> dict:
    """Format a bar record for DynamoDB insertion."""
    return {
        "pk": f"BAR#{bar['bar_id']}",
        "sk": "META",
        "bar_id": bar['bar_id'],
        "name": bar['name'],
        "city": bar['city'],
        "state": bar['state'],
        "address": bar['address'],
        "zip_code": bar['zip_code'],
        "image_url": bar['image_url']
    }


def seed_bars():
    """Load bars from JSON and insert into DynamoDB."""
    # Get the path to bars.json
    script_dir = os.path.dirname(__file__)
    bars_json_path = os.path.join(script_dir, '..', 'data', 'bars.json')
    
    # Load bars data
    print(f"Loading bars from {bars_json_path}...")
    bars = load_bars_data(bars_json_path)
    print(f"Loaded {len(bars)} bars")
    
    # Initialize DynamoDB client
    print("Initializing DynamoDB client...")
    client = DynamoClient()
    
    # Insert each bar into DynamoDB
    print("Inserting bars into DynamoDB...")
    for bar in bars:
        try:
            formatted_bar = format_bar_for_dynamo(bar)
            client.put_item(formatted_bar)
            print(f"✓ Inserted: {bar['name']}")
        except Exception as e:
            print(f"✗ Error inserting {bar['name']}: {e}")
            return False
    
    # Verify data was inserted by scanning the table
    print("\nVerifying data in DynamoDB...")
    try:
        items = client.scan()
        print(f"Found {len(items)} items in the table")
        
        if len(items) > 0:
            print("\nSample of inserted data:")
            for item in items[:3]:  # Show first 3 items
                print(f"  - {item.get('name')} ({item.get('bar_id')})")
        
        print("\n✓ Seed completed successfully!")
        return True
    except Exception as e:
        print(f"✗ Error verifying data: {e}")
        return False


if __name__ == '__main__':
    success = seed_bars()
    sys.exit(0 if success else 1)
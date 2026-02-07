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

from fastapi import FastAPI
from backend.storage.dynamo_client import DynamoClient

dynamo_client = DynamoClient()



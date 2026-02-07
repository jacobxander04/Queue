"""
High level wrapper for DynamoDB client. Provides methods and helpers for intefacing with DynamoDB. 

This is the main interface for the rest of the codebase to interact with DynamoDB.
"""

import boto3
from botocore.exceptions import ClientError
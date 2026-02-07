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
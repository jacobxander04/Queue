"""
High level wrapper for DynamoDB client. Provides methods and helpers for interfacing with DynamoDB. 

This is the main interface for the rest of the codebase to interact with DynamoDB.
"""

import os
import boto3
from botocore.exceptions import ClientError
from typing import Dict, List, Optional, Any
from decimal import Decimal


class DynamoClient:
    """High-level DynamoDB client with CRUD operations and query helpers."""
    
    def __init__(self, table_name: str = None, region_name: str = None):
        """
        Initialize DynamoDB client with credentials from environment variables.
        
        Args:
            table_name: DynamoDB table name (defaults to AWS_DYNAMO_TABLE_NAME from .env)
            region_name: AWS region (defaults to AWS_REGION from .env)
        """
        self.table_name = table_name or os.getenv('AWS_DYNAMO_TABLE_NAME', 'BarLineTable')
        self.region_name = region_name or os.getenv('AWS_REGION', 'us-east-1')
        
        # Create DynamoDB resource with credentials from environment
        self.dynamodb = boto3.resource(
            'dynamodb',
            region_name=self.region_name,
            aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID'),
            aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY')
        )
        
        self.table = self.dynamodb.Table(self.table_name)
    
    def put_item(self, item: Dict[str, Any]) -> Dict[str, Any]:
        """
        Add or replace an item in the table.
        
        Args:
            item: Dictionary containing the item data
            
        Returns:
            Response from DynamoDB
            
        Raises:
            ClientError: If the operation fails
        """
        try:
            response = self.table.put_item(Item=item)
            return response
        except ClientError as e:
            print(f"Error putting item: {e.response['Error']['Message']}")
            raise
    
    def get_item(self, key: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """
        Retrieve an item by its primary key.
        
        Args:
            key: Dictionary with partition key (and sort key if applicable)
            
        Returns:
            The item if found, None otherwise
            
        Raises:
            ClientError: If the operation fails
        """
        try:
            response = self.table.get_item(Key=key)
            return response.get('Item')
        except ClientError as e:
            print(f"Error getting item: {e.response['Error']['Message']}")
            raise
    
    def update_item(
        self, 
        key: Dict[str, Any], 
        update_expression: str,
        expression_attribute_values: Dict[str, Any],
        expression_attribute_names: Optional[Dict[str, str]] = None
    ) -> Dict[str, Any]:
        """
        Update an existing item in the table.
        
        Args:
            key: Primary key of the item to update
            update_expression: Update expression (e.g., "SET #name = :name")
            expression_attribute_values: Values for the update expression
            expression_attribute_names: Optional name substitutions for reserved words
            
        Returns:
            Response from DynamoDB including updated attributes
            
        Raises:
            ClientError: If the operation fails
        """
        try:
            params = {
                'Key': key,
                'UpdateExpression': update_expression,
                'ExpressionAttributeValues': expression_attribute_values,
                'ReturnValues': 'ALL_NEW'
            }
            
            if expression_attribute_names:
                params['ExpressionAttributeNames'] = expression_attribute_names
            
            response = self.table.update_item(**params)
            return response
        except ClientError as e:
            print(f"Error updating item: {e.response['Error']['Message']}")
            raise
    
    def delete_item(self, key: Dict[str, Any]) -> Dict[str, Any]:
        """
        Delete an item from the table.
        
        Args:
            key: Primary key of the item to delete
            
        Returns:
            Response from DynamoDB
            
        Raises:
            ClientError: If the operation fails
        """
        try:
            response = self.table.delete_item(Key=key)
            return response
        except ClientError as e:
            print(f"Error deleting item: {e.response['Error']['Message']}")
            raise
    
    def query(
        self,
        key_condition_expression: str,
        expression_attribute_values: Dict[str, Any],
        expression_attribute_names: Optional[Dict[str, str]] = None,
        index_name: Optional[str] = None,
        filter_expression: Optional[str] = None,
        limit: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """
        Query items using partition key and optional sort key conditions.
        
        Args:
            key_condition_expression: Key condition (e.g., "pk = :pk AND sk > :sk")
            expression_attribute_values: Values for the expression
            expression_attribute_names: Optional name substitutions
            index_name: Optional GSI/LSI name
            filter_expression: Optional filter expression
            limit: Maximum number of items to return
            
        Returns:
            List of items matching the query
            
        Raises:
            ClientError: If the operation fails
        """
        try:
            params = {
                'KeyConditionExpression': key_condition_expression,
                'ExpressionAttributeValues': expression_attribute_values
            }
            
            if expression_attribute_names:
                params['ExpressionAttributeNames'] = expression_attribute_names
            if index_name:
                params['IndexName'] = index_name
            if filter_expression:
                params['FilterExpression'] = filter_expression
            if limit:
                params['Limit'] = limit
            
            response = self.table.query(**params)
            return response.get('Items', [])
        except ClientError as e:
            print(f"Error querying items: {e.response['Error']['Message']}")
            raise
    
    def scan(
        self,
        filter_expression: Optional[str] = None,
        expression_attribute_values: Optional[Dict[str, Any]] = None,
        expression_attribute_names: Optional[Dict[str, str]] = None,
        limit: Optional[int] = None
    ) -> List[Dict[str, Any]]:
        """
        Scan entire table (expensive operation, use sparingly).
        
        Args:
            filter_expression: Optional filter expression
            expression_attribute_values: Values for the filter expression
            expression_attribute_names: Optional name substitutions
            limit: Maximum number of items to return
            
        Returns:
            List of items from the scan
            
        Raises:
            ClientError: If the operation fails
        """
        try:
            params = {}
            
            if filter_expression:
                params['FilterExpression'] = filter_expression
            if expression_attribute_values:
                params['ExpressionAttributeValues'] = expression_attribute_values
            if expression_attribute_names:
                params['ExpressionAttributeNames'] = expression_attribute_names
            if limit:
                params['Limit'] = limit
            
            response = self.table.scan(**params)
            return response.get('Items', [])
        except ClientError as e:
            print(f"Error scanning table: {e.response['Error']['Message']}")
            raise
    
    def batch_get_items(self, keys: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Retrieve multiple items in a single request (up to 100 items).
        
        Args:
            keys: List of primary keys to retrieve
            
        Returns:
            List of items found
            
        Raises:
            ClientError: If the operation fails
        """
        try:
            response = self.dynamodb.batch_get_item(
                RequestItems={
                    self.table_name: {'Keys': keys}
                }
            )
            return response.get('Responses', {}).get(self.table_name, [])
        except ClientError as e:
            print(f"Error batch getting items: {e.response['Error']['Message']}")
            raise
    
    def batch_write_items(self, items: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Write multiple items in a single request (up to 25 items).
        
        Args:
            items: List of items to write
            
        Returns:
            Response from DynamoDB
            
        Raises:
            ClientError: If the operation fails
        """
        try:
            with self.table.batch_writer() as batch:
                for item in items:
                    batch.put_item(Item=item)
            return {'status': 'success'}
        except ClientError as e:
            print(f"Error batch writing items: {e.response['Error']['Message']}")
            raise
    
    def item_exists(self, key: Dict[str, Any]) -> bool:
        """
        Check if an item exists in the table.
        
        Args:
            key: Primary key to check
            
        Returns:
            True if item exists, False otherwise
        """
        item = self.get_item(key)
        return item is not None
    
    def get_table_info(self) -> Dict[str, Any]:
        """
        Get metadata about the table.
        
        Returns:
            Dictionary with table metadata
        """
        try:
            return {
                'table_name': self.table.table_name,
                'item_count': self.table.item_count,
                'table_size_bytes': self.table.table_size_bytes,
                'table_status': self.table.table_status,
                'creation_date': self.table.creation_date_time
            }
        except ClientError as e:
            print(f"Error getting table info: {e.response['Error']['Message']}")
            raise
    
    @staticmethod
    def convert_float_to_decimal(data: Any) -> Any:
        """
        Convert float values to Decimal for DynamoDB compatibility.
        
        Args:
            data: Data structure that may contain floats
            
        Returns:
            Data with floats converted to Decimal
        """
        if isinstance(data, float):
            return Decimal(str(data))
        elif isinstance(data, dict):
            return {k: DynamoClient.convert_float_to_decimal(v) for k, v in data.items()}
        elif isinstance(data, list):
            return [DynamoClient.convert_float_to_decimal(item) for item in data]
        return data
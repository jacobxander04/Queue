"""
BarLine Configuration.

File loads environment variables from .env and provides app-wide config settings.

This file also decides which storage backend to use.
"""

import os
from dotenv import load_dotenv
import os
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

# Load variables from .env file (MONGO_URI, etc.)
load_dotenv()

# MongoDB connection string - use same format as Posting Discovery API
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/repairo-jobs")

# Extract database name from URI or use default
# This will be 'repairo-jobs' to match the Posting Discovery API
if "?" in MONGO_URI:
    # Handle URI with auth parameters
    db_part = MONGO_URI.split("/")[-1].split("?")[0]
else:
    # Simple URI without auth parameters
    db_part = MONGO_URI.split("/")[-1] if "/" in MONGO_URI else "repairo-jobs"

DB_NAME = db_part or "repairo-jobs"

# Create an async MongoDB client and database handle
# Use the same database as Posting Discovery API
client = AsyncIOMotorClient(MONGO_URI)
db = client[DB_NAME]

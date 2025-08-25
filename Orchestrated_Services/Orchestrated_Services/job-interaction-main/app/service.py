from fastapi import HTTPException
from datetime import datetime, timezone
from .models import JobStatus
from .db import db

# Use MongoDB collection "jobs" - same as Posting Discovery API
jobs_coll = db["jobs"]

# Utility to always get current UTC time
def now(): return datetime.now(timezone.utc)

# Ensure indexes exist on the jobs collection
async def ensure_indexes():
    # Create indexes for the jobs collection (MongoDB ObjectId is already indexed)
    await jobs_coll.create_index("customerId")
    await jobs_coll.create_index("tradesmanId")
    await jobs_coll.create_index("status")

# Get existing job document from the main jobs collection
async def get_job(job_id: str) -> dict:
    """Get job by ObjectId from the main jobs collection"""
    from bson import ObjectId
    try:
        # Convert string to ObjectId for MongoDB lookup
        object_id = ObjectId(job_id)
        doc = await jobs_coll.find_one({"_id": object_id})
        if not doc:
            raise HTTPException(404, f"Job {job_id} not found")
        return doc
    except Exception as e:
        raise HTTPException(404, f"Job {job_id} not found or invalid ID format")

# Accept a job (provider only, open -> accepted)
async def accept_job(job_id: str, actor: str, role: str) -> dict:
    """Accept a job - updates the main jobs collection"""
    if role != "service_provider":
        raise HTTPException(403, "Only providers can accept")
    
    from bson import ObjectId
    object_id = ObjectId(job_id)
    
    # Update the job in the main jobs collection
    res = await jobs_coll.find_one_and_update(
        {"_id": object_id, "status": JobStatus.OPEN},
        {"$set": {
            "status": JobStatus.ACCEPTED,
            "tradesmanId": str(actor),
            "updatedAt": now()  # Use updatedAt to match the Job schema
        }},
        return_document=True
    )
    
    # If job already accepted by same provider, return it (idempotent)
    if res: 
        return res
        
    # Check if job was already accepted by the same provider
    cur = await jobs_coll.find_one({"_id": object_id})
    if cur and cur.get("status") == JobStatus.ACCEPTED and cur.get("tradesmanId") == str(actor):
        return cur
        
    raise HTTPException(409, "Job not available to accept (may already be accepted by another provider)")

# Cancel a job (only accepted provider or original customer)
# When cancelled: set tradesmanId to null and status back to open
async def cancel_job(job_id: str, actor: str, customer_id: str) -> dict:
    """Cancel a job - sets tradesmanId to null and status back to open"""
    from bson import ObjectId
    object_id = ObjectId(job_id)
    
    # Get current job state
    cur = await jobs_coll.find_one({"_id": object_id})
    if not cur:
        raise HTTPException(404, f"Job {job_id} not found")
    
    # Check if job is already in a final state
    if cur["status"] in (JobStatus.COMPLETED,):
        raise HTTPException(409, "Cannot cancel a completed job")
    
    # If already open (cancelled), return current state
    if cur["status"] == JobStatus.OPEN and cur.get("tradesmanId") is None:
        return cur
    
    # Permission check: only accepted provider or original customer can cancel
    if str(actor) not in {cur.get("tradesmanId"), customer_id}:
        raise HTTPException(403, "Only accepted provider or customer can cancel")
    
    # Cancel the job: set status to open and tradesmanId to null
    res = await jobs_coll.find_one_and_update(
        {"_id": object_id},
        {"$set": {
            "status": JobStatus.OPEN,      # Set back to open
            "tradesmanId": None,           # Clear the tradesman
            "updatedAt": now()             # Update timestamp
        }},
        return_document=True
    )
    return res

# Complete a job (only accepted provider)
async def complete_job(job_id: str, actor: str) -> dict:
    """Complete a job - updates the main jobs collection"""
    from bson import ObjectId
    object_id = ObjectId(job_id)
    
    # Update the job in the main jobs collection
    res = await jobs_coll.find_one_and_update(
        {"_id": object_id,
         "status": JobStatus.ACCEPTED,
         "tradesmanId": str(actor)},
        {"$set": {
            "status": JobStatus.COMPLETED,
            "updatedAt": now()  # Use updatedAt to match the Job schema
        }},
        return_document=True
    )
    if not res:
        raise HTTPException(403, "Only the accepted provider can complete this job")
    return res

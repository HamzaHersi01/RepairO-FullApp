from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from uuid import UUID
import os, httpx

from .auth import current_user, UserCtx
from .schema import InteractionOut
from .service import get_job, accept_job, cancel_job, complete_job, ensure_indexes

from .db import db

API_PREFIX = "/api/v1"  # versioned base path for gateway routing
ROOT_PATH = os.getenv("ROOT_PATH", "")  # e.g. "/job-interaction" if mounted behind gateway
JOB_SVC_URL = os.getenv("JOB_SVC_URL", "http://localhost:3001")

api = FastAPI(
    title="Job Interaction Service (Mongo)",
    version="1.2.0",
    root_path=ROOT_PATH  # lets a gateway mount your service at a sub-path
)

# CORS (allow local dev + gateway)
api.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ALLOW_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@api.on_event("startup")
async def startup():
    await ensure_indexes()

@api.get("/healthz")
def healthz():
    return {"status": "ok"}

# --- Error shape normalizer (helpful for gateways/clients) ---
@api.middleware("http")
async def add_request_context(request: Request, call_next):
    response = await call_next(request)
    # add a simple correlation header if none present; gateways can also inject X-Request-ID
    if "x-request-id" not in response.headers:
        response.headers["x-request-id"] = request.headers.get("x-request-id", "")
    return response

def map_job_payload(payload: dict) -> dict:
    raw_id = payload.get("id")
    customer = payload.get("customerId")
    status = (payload.get("status") or "open").lower()
    tradesman_id = payload.get("tradesmanId")
    if not raw_id or not customer:
        raise KeyError("Missing required fields in job payload (id/customerId)")
    if status not in {"open", "accepted", "completed", "cancelled"}:
        status = "open"
    return {"id": raw_id, "customerId": customer, "status": status, "tradesmanId": tradesman_id}

def job_doc_to_interaction_out(job_doc: dict) -> InteractionOut:
    """Convert MongoDB job document to InteractionOut format"""
    return InteractionOut(
        id=str(job_doc["_id"]),  # Convert ObjectId to string
        status=job_doc.get("status", "open"),
        customerId=job_doc.get("customerId", ""),
        tradesmanId=job_doc.get("tradesmanId"),
        accepted_at=job_doc.get("createdAt") if job_doc.get("status") == "accepted" else None,
        completed_at=job_doc.get("updatedAt") if job_doc.get("status") == "completed" else None,
        cancelled_at=job_doc.get("updatedAt") if job_doc.get("status") == "open" and job_doc.get("tradesmanId") is None else None,
        cancelled_by=None  # Not tracked in main jobs collection
    )

# Note: fetch_job function removed since we now work directly with the main jobs collection
# All job interaction operations now work directly with the shared database


# ----- Versioned routes under /api/v1 -----

@api.get(f"{API_PREFIX}/jobs/{{job_id}}/interaction", response_model=InteractionOut, tags=["interaction"])
async def read(job_id: str):
    """Get job interaction status from the main jobs collection"""
    job_doc = await get_job(job_id)
    return job_doc_to_interaction_out(job_doc)

@api.post(f"{API_PREFIX}/jobs/{{job_id}}/accept", response_model=InteractionOut, tags=["interaction"])
async def accept(job_id: str, user: UserCtx = Depends(current_user)):
    """Accept a job - updates main jobs collection directly"""
    job_doc = await accept_job(job_id, user.user_id, user.role)
    return job_doc_to_interaction_out(job_doc)

@api.post(f"{API_PREFIX}/jobs/{{job_id}}/cancel", response_model=InteractionOut, tags=["interaction"])
async def cancel(job_id: str, user: UserCtx = Depends(current_user)):
    """Cancel a job - sets tradesmanId to null and status back to open"""
    # Get job details first to get customer_id for permission check
    job_doc = await get_job(job_id)
    customer_id = job_doc.get("customerId")
    
    # Cancel the job (sets status to open and tradesmanId to null)
    updated_doc = await cancel_job(job_id, user.user_id, customer_id)
    return job_doc_to_interaction_out(updated_doc)

@api.post(f"{API_PREFIX}/jobs/{{job_id}}/complete", response_model=InteractionOut, tags=["interaction"])
async def complete(job_id: str, user: UserCtx = Depends(current_user)):
    """Complete a job - updates main jobs collection directly"""
    job_doc = await complete_job(job_id, user.user_id)
    return job_doc_to_interaction_out(job_doc)


# --- DEV helpers (local fallback visibility) ---
DEV_MODE = os.getenv("DEV_MODE", "1") == "1"  # leave on while developing

@api.get(f"{API_PREFIX}/dev/jobs/{{job_id}}", tags=["dev"])
async def dev_show_local_job(job_id: str):
    """
    Show what's stored in main jobs collection for this ObjectId.
    """
    if not DEV_MODE: raise HTTPException(404)
    from bson import ObjectId
    try:
        object_id = ObjectId(job_id)
        doc = await db["jobs"].find_one({"_id": object_id})
        if doc:
            # Convert ObjectId to string for JSON serialization
            doc["_id"] = str(doc["_id"])
        return {"exists": bool(doc), "doc": doc}
    except:
        return {"exists": False, "doc": None, "error": "Invalid ObjectId format"}

@api.post(f"{API_PREFIX}/dev/seed", tags=["dev"])
async def dev_seed_job(body: dict):
    """
    WARNING: This endpoint is disabled when using the main jobs collection.
    Use the Posting Discovery API to create jobs instead.
    """
    if not DEV_MODE: raise HTTPException(404)
    raise HTTPException(400, 
        "Job seeding disabled. Use Posting Discovery API POST /api/jobs/postJobs to create jobs.")

import os, json
from jose import jwt
from fastapi import Header, HTTPException
from bson import ObjectId
from .db import db

# JWT configuration
ALGO_RS256 = "RS256"                       # For services that sign with RS256
ALGO_HS256 = "HS256"                       # For services that sign with HS256 (User Management)
PUBKEY = os.getenv("PUBLIC_KEY_PEM", "")   # Public key loaded from .env
JWT_SECRET = os.getenv("JWT_SECRET", "")   # JWT secret for HS256 verification

# Class to hold authenticated user context (id + role)
class UserCtx:
    def __init__(self, user_id: str, role: str):
        self.user_id = user_id
        self.role = role

# Helper function to determine user role
def determine_user_role(user_id: str) -> str:
    """
    Determine user role based on user ID pattern.
    For testing purposes, we'll use a simple heuristic.
    In production, this should query the User Management service or database.
    """
    # For now, default to service_provider for testing
    # In production, this would query the User Management service
    return "service_provider"

# Dependency that checks Authorization header on every request
async def current_user(authorization: str = Header(None)) -> UserCtx:
    if not authorization:
        raise HTTPException(401, "Missing Authorization header")

    token = authorization.removeprefix("Bearer ").strip()

    # ✅ Case 1: verify a real JWT from User Management service (HS256 with secret)
    if JWT_SECRET:
        try:
            claims = jwt.decode(token, JWT_SECRET, algorithms=[ALGO_HS256])
            user_id = claims.get("userId") or claims.get("sub")
            if not user_id:
                raise HTTPException(401, "JWT missing user ID")
            
            # Determine role (simplified for testing)
            role = determine_user_role(user_id)
            return UserCtx(user_id, role)
        except Exception as e:
            # If JWT verification fails, continue to other methods
            pass

    # ✅ Case 2: verify a real JWT from other services (RS256 with public key)
    if PUBKEY:
        try:
            claims = jwt.decode(token, PUBKEY, algorithms=[ALGO_RS256])
            return UserCtx(claims["sub"], claims["role"])
        except Exception:
            # If RS256 verification fails, continue to dev mode
            pass

    # ✅ Case 3: dev mode (allow JSON payload as Bearer token)
    try:
        payload = json.loads(token)  # e.g. {"sub":"uuid","role":"service_provider"}
        return UserCtx(payload["sub"], payload["role"])
    except Exception:
        raise HTTPException(401, "Invalid token - JWT verification failed and dev mode token invalid")

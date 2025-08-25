from pydantic import BaseModel
from datetime import datetime

# Defines the JSON shape we return to clients.
# Pydantic handles validation & conversion.
# Updated to match Posting-Discovery API format
class InteractionOut(BaseModel):
    id: str  # Changed from UUID to str to work with ObjectIds
    status: str
    tradesmanId: str | None = None  # Changed from accepted_by to tradesmanId
    customerId: str  # Added to match posting API
    accepted_at: datetime | None = None
    completed_at: datetime | None = None
    cancelled_at: datetime | None = None  # Changed spelling to match posting API
    cancelled_by: str | None = None  # Changed spelling and type to match posting API

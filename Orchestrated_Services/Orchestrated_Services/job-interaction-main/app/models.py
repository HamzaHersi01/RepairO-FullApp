# Simple status constants for the Job lifecycle.
# With Mongo we don't need SQLAlchemy models (schema-less DB).
# Status values match the Posting-Discovery API format (lowercase)
class JobStatus(str):
    OPEN = "open"          # Job created but not yet accepted
    ACCEPTED = "accepted"  # Job taken by a service provider
    COMPLETED = "completed" # Job finished by provider
    CANCELLED = "cancelled"   # Job cancelled (by provider or customer) - British spelling to match posting API

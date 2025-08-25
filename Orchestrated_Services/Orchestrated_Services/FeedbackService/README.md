# Feedback Microservice (RepairO)

## University Project Submission
**Student**: Sayli Raju Dabhade - 24161759
**Course**: Service Oreineted Architecture

## Technologies Used
- **Backend**: C# .NET 8 (Minimal API)
- **Database**: PostgreSQL with Entity Framework Core
- **Containerization**: Docker & Docker Compose
- **API Documentation**: Swagger/OpenAPI
- **Authentication**: JWT Bearer (optional)

## Architecture Overview
This microservice implements a clean, modern architecture following best practices:

### Components
- **Minimal API**: Lightweight, high-performance endpoint definitions
- **Entity Framework Core**: ORM for database operations with PostgreSQL
- **DTO Pattern**: Clean separation between API contracts and domain models
- **Service Layer**: Business logic encapsulation (Rating Aggregator)
- **Validation Layer**: Input validation with detailed error responses
- **Docker Integration**: Containerized deployment with multi-stage builds

### Design Patterns
- **Dependency Injection**: Built-in .NET DI container
- **Repository Pattern**: Implemented through EF Core DbContext
- **Factory Pattern**: Service configuration and creation
- **Strategy Pattern**: JWT authentication (configurable)

## Quick Start
```bash
# Prerequisites: Docker Desktop installed and running

# 1. Create project structure
mkdir -p feedback-service/src/FeedbackService/{Models,Data,Dtos,Services,Validation}
cd feedback-service

# 2. Copy all project files to respective folders

# 3. Start the application
docker compose up --build

# 4. Access the service
# Swagger UI: http://localhost:8080/swagger
# Health Check: http://localhost:8080/health




# API Endpoints
# Core Operations
# MethodEndpointDescriptionPOST/api/reviewsSubmit a new reviewGET/api/reviews/{providerId}Get all reviews for a providerGET/api/reviews/{providerId}/averageGet average rating for a providerDELETE/api/reviews/{id}Delete a specific reviewGET/healthHealth check endpoint

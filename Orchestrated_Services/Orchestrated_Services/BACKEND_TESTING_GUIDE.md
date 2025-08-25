# 🧪 RepairO Backend End-to-End Testing Guide

## 📋 Overview

This guide provides a complete Insomnia test suite for testing the RepairO microservices backend from start to finish. The test suite covers all four microservices and demonstrates the complete user journey.

## 🏗️ Architecture Under Test

```
┌─────────────────────────────────────────────────────────────┐
│                Orchestrator (API Gateway)                   │
│                  http://localhost:8080                      │
└─────────────────────┬───────────────────────────────────────┘
                     │
    ┌────────────────┼────────────────┬───────────────────┐
    │                │                │                   │
┌───▼───┐    ┌───────▼──┐    ┌───────▼───┐    ┌─────────▼──┐
│ User  │    │ Posting  │    │    Job    │    │ Feedback   │
│ Mgmt  │    │Discovery │    │Interaction│    │  Service   │
│:3000  │    │  :3001   │    │   :3002   │    │   :3003    │
└───────┘    └──────────┘    └───────────┘    └────────────┘
```

## 🚀 Quick Setup

### 1. Import into Insomnia
1. Open Insomnia
2. Click **Create** → **Import from File**
3. Select `INSOMNIA_TEST_SUITE.json`
4. The test suite will be imported with all organized folders

### 2. Environment Setup
The test suite includes environment variables that need to be populated:
- `base_url`: `http://localhost:8080` (already set)
- `customer_token`: Will be populated after login
- `provider_token`: Will be populated after login  
- `customer_id`: Will be populated after login
- `provider_id`: Will be populated after login
- `job_id`: Will be populated after job creation

## 📝 Complete End-to-End Test Flow

### 🔐 Phase 1: Authentication (4 requests)

#### 1. Register Customer
```http
POST http://localhost:8080/api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Customer", 
  "email": "john.customer@example.com",
  "password": "password123",
  "phoneNumber": "1234567890",
  "address": "123 Main St",
  "postcode": "B7 4EW"
}
```
**Expected**: 201 Created with user details

#### 2. Register Service Provider
```http
POST http://localhost:8080/api/auth/register-provider
Content-Type: application/json

{
  "firstName": "Mike",
  "lastName": "Provider",
  "email": "mike.provider@example.com",
  "password": "password123",
  "phoneNumber": "0987654321", 
  "address": "456 Service St",
  "postcode": "B7 4EW",
  "expertise": ["Plumbing", "Electrical"],
  "experienceYears": 5,
  "description": "Professional service provider"
}
```
**Expected**: 201 Created with provider details

#### 3. Login Customer
```http
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "email": "john.customer@example.com",
  "password": "password123"
}
```
**Expected**: 200 OK with JWT token
**Action**: Copy `token` to `customer_token` environment variable
**Action**: Copy `user.id` to `customer_id` environment variable

#### 4. Login Service Provider
```http
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "email": "mike.provider@example.com", 
  "password": "password123"
}
```
**Expected**: 200 OK with JWT token
**Action**: Copy `token` to `provider_token` environment variable
**Action**: Copy `user.id` to `provider_id` environment variable

### 💼 Phase 2: Job Management (3 requests)

#### 5. Create Job (Customer)
```http
POST http://localhost:8080/api/orchestrated/jobs
Authorization: Bearer {{ customer_token }}
Content-Type: application/json

{
  "title": "Fix Kitchen Sink",
  "description": "Kitchen sink is leaking and needs urgent repair",
  "category": "Plumbing",
  "location": {
    "address": "123 Main St",
    "city": "Birmingham", 
    "state": "West Midlands",
    "zipCode": "B7 4EW",
    "coordinates": {
      "lat": 52.4862,
      "lng": -1.8904
    }
  }
}
```
**Expected**: 201 Created with job details
**Action**: Copy `_id` to `job_id` environment variable

#### 6. Get All Jobs
```http
GET http://localhost:8080/api/jobs
Authorization: Bearer {{ provider_token }}
```
**Expected**: 200 OK with array of jobs including the created job

#### 7. Get Job Details  
```http
GET http://localhost:8080/api/jobs/{{ job_id }}
Authorization: Bearer {{ provider_token }}
```
**Expected**: 200 OK with specific job details

### 🔄 Phase 3: Job Interactions (3 requests)

#### 8. Accept Job (Provider)
```http
POST http://localhost:8080/api/orchestrated/jobs/{{ job_id }}/accept
Authorization: Bearer {{ provider_token }}
```
**Expected**: 200 OK with interaction details showing accepted status

#### 9. Get Job with Interaction
```http
GET http://localhost:8080/api/orchestrated/jobs/{{ job_id }}/with-interaction
Authorization: Bearer {{ customer_token }}
```
**Expected**: 200 OK with job + interaction data

#### 10. Complete Job (Provider)
```http
POST http://localhost:8080/api/orchestrated/jobs/{{ job_id }}/complete
Authorization: Bearer {{ provider_token }}
```
**Expected**: 200 OK with interaction showing completed status

### ⭐ Phase 4: Feedback & Reviews (5 requests)

#### 11. Submit Review (Customer)
```http
POST http://localhost:8080/api/orchestrated/jobs/{{ job_id }}/review
Authorization: Bearer {{ customer_token }}
Content-Type: application/json

{
  "rating": 5,
  "comment": "Outstanding work! Professional and efficient service."
}
```
**Expected**: 201 Created with review confirmation
**Note**: This tests the GUID conversion system!

#### 12. Get Provider Reviews
```http
GET http://localhost:8080/api/reviews/{{ provider_id }}
```
**Expected**: 200 OK with reviews array and average rating

#### 13. Get Provider Average Rating
```http
GET http://localhost:8080/api/reviews/{{ provider_id }}/average
```
**Expected**: 200 OK with average rating

#### 14. Get Enhanced Provider Profile
```http
GET http://localhost:8080/api/orchestrated/service-provider/{{ provider_id }}/profile-with-reviews
```
**Expected**: 200 OK with provider profile + reviews + rating

#### 15. Get Complete Job Details
```http
GET http://localhost:8080/api/orchestrated/jobs/{{ job_id }}/complete-details
```
**Expected**: 200 OK with job + interaction + provider rating

### 👤 Phase 5: User Profiles (2 requests)

#### 16. Get Customer Profile
```http
GET http://localhost:8080/api/users/profile
Authorization: Bearer {{ customer_token }}
```
**Expected**: 200 OK with customer profile details

#### 17. Get Provider Profile
```http
GET http://localhost:8080/api/service-providers/profile
Authorization: Bearer {{ provider_token }}
```
**Expected**: 200 OK with provider profile details

### 📊 Phase 6: Dashboard & Analytics (2 requests)

#### 18. Customer Dashboard
```http
GET http://localhost:8080/api/orchestrated/dashboard
Authorization: Bearer {{ customer_token }}
```
**Expected**: 200 OK with dashboard data and job statistics

#### 19. Jobs with Interactions
```http
GET http://localhost:8080/api/orchestrated/jobs-with-interactions
Authorization: Bearer {{ provider_token }}
```
**Expected**: 200 OK with jobs enhanced with interaction data

### 🏥 Phase 7: Health Checks (2 requests)

#### 20. Orchestrator Health Check
```http
GET http://localhost:8080/health
```
**Expected**: 200 OK with all services showing healthy status

#### 21. Feedback Service Health
```http
GET http://localhost:3003/health
```
**Expected**: 200 OK with `{"status":"ok"}`

### 🎯 Phase 8: Direct Feedback Service Testing (2 requests)

#### 22. Direct Review Submission
```http
POST http://localhost:3003/api/reviews
Content-Type: application/json

{
  "jobId": "68ac58c4-3297-c197-4c89-b03d00000000",
  "reviewerId": "68ac5587-0143-fa7e-8e83-951d00000000", 
  "providerId": "68ac5589-0143-fa7e-8e83-952000000000",
  "rating": 4,
  "comment": "Good service, completed on time."
}
```
**Expected**: 201 Created (tests direct GUID format)

#### 23. Direct Get Reviews
```http
GET http://localhost:3003/api/reviews/68ac5589-0143-fa7e-8e83-952000000000
```
**Expected**: 200 OK with reviews in GUID format

## 🔧 Testing Features

### Core Functionalities Tested:
- ✅ **User Registration & Authentication** (User Management)
- ✅ **Job Creation & Discovery** (Posting Discovery)  
- ✅ **Job Workflow Management** (Job Interaction)
- ✅ **Review & Rating System** (Feedback Service)
- ✅ **Cross-Service Orchestration** (API Gateway)
- ✅ **ID Format Conversion** (ObjectId ↔ GUID)
- ✅ **JWT Authentication** (Across all services)
- ✅ **Database Integration** (MongoDB + PostgreSQL)

### Advanced Features:
- 🔄 **Orchestrated Workflows** (Multi-service operations)
- 🔍 **Data Enrichment** (Combined service data)
- 🎯 **Business Logic Validation** (Only completed jobs can be reviewed)
- 📊 **Analytics & Dashboards** (Aggregated data views)
- 🏥 **Health Monitoring** (Service status tracking)

## 📈 Expected Results

### Successful Test Completion Indicators:
1. **All requests return 2xx status codes**
2. **JWT tokens are properly generated and accepted**
3. **Job workflow progresses**: Open → Accepted → Completed → Reviewed
4. **Reviews are stored and retrievable** with correct ratings
5. **Provider profiles show enhanced data** with ratings
6. **GUID conversion works seamlessly** between services
7. **Health checks show all services healthy**

### Key Data Validation:
- **User IDs match** across login responses and profile requests
- **Job ID remains consistent** throughout workflow
- **Provider ID links correctly** between job acceptance and reviews
- **Reviews appear** in both direct and orchestrated endpoints
- **Average ratings calculate correctly** from submitted reviews

## 🚨 Troubleshooting

### Common Issues:
1. **401 Unauthorized**: Check JWT tokens are copied correctly
2. **404 Not Found**: Verify IDs are set in environment variables
3. **Service Unavailable**: Run `docker-compose up -d` to start services
4. **GUID Format Errors**: Use orchestrated endpoints for automatic conversion

### Debug Endpoints:
- **Orchestrator Logs**: `docker logs repairo-orchestrator`
- **Service Status**: `docker ps`
- **Database Check**: Access via MongoDB/PostgreSQL clients

## 🎯 Success Criteria

**Full end-to-end test success means:**
- ✅ 23/23 requests complete successfully
- ✅ Complete user journey from registration to review
- ✅ All microservices communicate properly
- ✅ Data consistency across all services
- ✅ Feedback system fully functional with GUID conversion

**This test suite validates the entire RepairO backend ecosystem!** 🚀

---

## 📍 Complete Route Reference

### 🌐 **Orchestrator (API Gateway) Routes** - `http://localhost:8080`

#### **Authentication Routes**
```http
POST   /api/auth/register                    # Register customer
POST   /api/auth/register-provider          # Register service provider  
POST   /api/auth/login                      # Login (customer/provider)
```

#### **User Management Routes**
```http
GET    /api/users/profile                   # Get customer profile
PUT    /api/users/profile                   # Update customer profile
GET    /api/service-providers/profile       # Get provider profile
PUT    /api/service-providers/profile       # Update provider profile
GET    /api/service-providers              # Get all providers
GET    /api/service-providers/:id          # Get specific provider
```

#### **Job Management Routes (Proxy)**
```http
GET    /api/jobs                           # Get all jobs
POST   /api/jobs                           # Create new job
GET    /api/jobs/:id                       # Get specific job
PUT    /api/jobs/:id                       # Update job
DELETE /api/jobs/:id                       # Delete job
GET    /api/jobs/search                    # Search jobs
GET    /api/jobs/category/:category        # Get jobs by category
```

#### **Job Interaction Routes (Proxy)**
```http
POST   /api/job-interactions/:jobId/accept          # Accept job
POST   /api/job-interactions/:jobId/complete        # Complete job
POST   /api/job-interactions/:jobId/cancel          # Cancel job
GET    /api/job-interactions/:jobId                 # Get interaction
GET    /api/job-interactions/user/:userId           # Get user interactions
```

#### **Orchestrated Routes (Enhanced Multi-Service)**
```http
POST   /api/orchestrated/jobs                       # Create job (enhanced)
GET    /api/orchestrated/jobs/:jobId/with-interaction    # Job + interaction data
POST   /api/orchestrated/jobs/:jobId/accept         # Accept job (orchestrated)
POST   /api/orchestrated/jobs/:jobId/complete       # Complete job (orchestrated)
POST   /api/orchestrated/jobs/:jobId/cancel         # Cancel job (orchestrated)
POST   /api/orchestrated/jobs/:jobId/review         # Submit review for job
GET    /api/orchestrated/jobs/:jobId/complete-details    # Job + interaction + rating
GET    /api/orchestrated/dashboard                  # User dashboard with stats
GET    /api/orchestrated/jobs-with-interactions     # Jobs enhanced with interactions
GET    /api/orchestrated/service-provider/:providerId/profile-with-reviews  # Provider + reviews
```

#### **Feedback Routes (Proxy to Feedback Service)**
```http
POST   /api/reviews                        # Submit review (GUID format)
GET    /api/reviews/:providerId            # Get provider reviews
GET    /api/reviews/:providerId/average    # Get provider average rating
DELETE /api/reviews/:reviewId             # Delete review
```

#### **Health & Monitoring**
```http
GET    /health                            # Orchestrator health check
GET    /                                  # Welcome message
```

---

### 🔐 **User Management Service** - `http://localhost:3000`

```http
POST   /api/auth/register                 # Register customer
POST   /api/auth/register-provider       # Register service provider
POST   /api/auth/login                   # Login
GET    /api/users/profile                # Get customer profile
PUT    /api/users/profile                # Update customer profile
GET    /api/service-providers/profile    # Get provider profile
PUT    /api/service-providers/profile    # Update provider profile
GET    /api/service-providers           # Get all providers
GET    /api/service-providers/:id       # Get specific provider
GET    /health                          # Health check
```

---

### 📋 **Posting Discovery Service** - `http://localhost:3001`

```http
GET    /api/jobs                         # Get all jobs
POST   /api/jobs                         # Create new job
GET    /api/jobs/:id                     # Get specific job
PUT    /api/jobs/:id                     # Update job
DELETE /api/jobs/:id                     # Delete job
GET    /api/jobs/search                  # Search jobs
GET    /api/jobs/category/:category      # Get jobs by category
GET    /health                          # Health check
```

---

### 🔄 **Job Interaction Service** - `http://localhost:3002`

```http
POST   /api/job-interactions/:jobId/accept     # Accept job
POST   /api/job-interactions/:jobId/complete   # Complete job  
POST   /api/job-interactions/:jobId/cancel     # Cancel job
GET    /api/job-interactions/:jobId            # Get interaction
GET    /api/job-interactions/user/:userId      # Get user interactions
GET    /dev/show-local-job/:jobId              # Dev: Show job details
GET    /health                                 # Health check
```

---

### ⭐ **Feedback Service** - `http://localhost:3003`

```http
POST   /api/reviews                       # Submit review (requires GUID format)
GET    /api/reviews/:providerId           # Get provider reviews
GET    /api/reviews/:providerId/average   # Get provider average rating
DELETE /api/reviews/:reviewId            # Delete review
GET    /health                           # Health check
```

---

## 🎯 **Route Testing Priority**

### **🔥 Critical Path (Core User Journey)**
```bash
1. POST /api/auth/register                     # Customer signup
2. POST /api/auth/register-provider           # Provider signup  
3. POST /api/auth/login                       # Authentication
4. POST /api/orchestrated/jobs                # Job creation
5. POST /api/orchestrated/jobs/:id/accept     # Job acceptance
6. POST /api/orchestrated/jobs/:id/complete   # Job completion
7. POST /api/orchestrated/jobs/:id/review     # Review submission
8. GET  /api/reviews/:providerId              # Review verification
9. GET  /health                               # System health
```

### **📊 Analytics & Enhanced Features**
```bash
10. GET /api/orchestrated/dashboard           # User analytics
11. GET /api/orchestrated/jobs-with-interactions  # Enhanced job data
12. GET /api/orchestrated/service-provider/:id/profile-with-reviews  # Enhanced profiles
13. GET /api/orchestrated/jobs/:id/complete-details  # Complete job view
```

### **🔍 Discovery & Search**
```bash
14. GET /api/jobs                             # Job discovery
15. GET /api/jobs/search                      # Job search
16. GET /api/jobs/category/:category          # Category filtering
17. GET /api/service-providers               # Provider discovery
```

### **👤 Profile Management**
```bash
18. GET /api/users/profile                    # Customer profile
19. GET /api/service-providers/profile       # Provider profile
20. PUT /api/users/profile                    # Profile updates
21. PUT /api/service-providers/profile       # Provider updates
```

---

## 🛠️ **Development & Debug Routes**

### **Direct Service Access (Bypass Orchestrator)**
```bash
# User Management Direct
http://localhost:3000/api/auth/login

# Job Discovery Direct  
http://localhost:3001/api/jobs

# Job Interaction Direct
http://localhost:3002/api/job-interactions/:jobId

# Feedback Service Direct
http://localhost:3003/api/reviews
```

### **Health Monitoring**
```bash
http://localhost:8080/health                 # All services status
http://localhost:3000/health                 # User Management  
http://localhost:3001/health                 # Posting Discovery
http://localhost:3002/health                 # Job Interaction
http://localhost:3003/health                 # Feedback Service
```

### **Database Access**
```bash
MongoDB: mongodb://localhost:27017/repairo   # Jobs, Users, Interactions
PostgreSQL: localhost:5432/feedbackdb       # Reviews & Ratings
```

---

## 📈 **Advanced Testing Scenarios**

### **Error Handling Routes**
```bash
GET    /api/jobs/nonexistent-id             # 404 testing
POST   /api/jobs (no auth)                  # 401 testing  
POST   /api/reviews (invalid GUID)          # 400 testing
GET    /api/nonexistent-endpoint            # Route not found
```

### **Performance Testing**
```bash
GET    /api/jobs                            # Load testing
GET    /api/service-providers              # Provider list performance
GET    /api/orchestrated/dashboard         # Dashboard response time
POST   /api/orchestrated/jobs              # Job creation performance
```

### **Security Testing**
```bash
# JWT Token Validation
GET    /api/users/profile (no token)        # Should return 401
GET    /api/users/profile (invalid token)   # Should return 401
GET    /api/users/profile (expired token)   # Should return 401

# Authorization Testing  
POST   /api/jobs/:id/accept (customer token)  # Should fail - only providers
POST   /api/jobs/:id/review (provider token)  # Should fail - only customers
```

---

**🎯 This comprehensive route reference covers every endpoint in your RepairO microservices ecosystem!**

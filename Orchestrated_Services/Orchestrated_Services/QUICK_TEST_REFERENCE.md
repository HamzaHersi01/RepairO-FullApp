# 🚀 Quick Test Reference - RepairO Backend

## 📱 Essential Test Flow (8 Critical Requests)

### 1. **Register & Login Customer**
```bash
# Register
POST http://localhost:8080/api/auth/register
{
  "firstName": "John", "lastName": "Customer",
  "email": "john@test.com", "password": "password123",
  "phoneNumber": "1234567890", "address": "123 Main St", "postcode": "B7 4EW"
}

# Login (save token)
POST http://localhost:8080/api/auth/login
{ "email": "john@test.com", "password": "password123" }
```

### 2. **Register & Login Provider**
```bash
# Register Provider
POST http://localhost:8080/api/auth/register-provider
{
  "firstName": "Mike", "lastName": "Provider", 
  "email": "mike@test.com", "password": "password123",
  "phoneNumber": "0987654321", "address": "456 Service St", "postcode": "B7 4EW",
  "expertise": ["Plumbing"], "experienceYears": 5, "description": "Professional plumber"
}

# Login Provider (save token)  
POST http://localhost:8080/api/auth/login
{ "email": "mike@test.com", "password": "password123" }
```

### 3. **Create Job (Customer)**
```bash
POST http://localhost:8080/api/orchestrated/jobs
Authorization: Bearer {customer_token}
{
  "title": "Fix Kitchen Sink",
  "description": "Leaking sink needs repair",
  "category": "Plumbing",
  "location": {
    "address": "123 Main St", "city": "Birmingham", "state": "West Midlands", 
    "zipCode": "B7 4EW", "coordinates": { "lat": 52.4862, "lng": -1.8904 }
  }
}
# Save job_id from response
```

### 4. **Accept Job (Provider)**
```bash
POST http://localhost:8080/api/orchestrated/jobs/{job_id}/accept
Authorization: Bearer {provider_token}
```

### 5. **Complete Job (Provider)**
```bash
POST http://localhost:8080/api/orchestrated/jobs/{job_id}/complete
Authorization: Bearer {provider_token}
```

### 6. **Submit Review (Customer)** ⭐
```bash
POST http://localhost:8080/api/orchestrated/jobs/{job_id}/review
Authorization: Bearer {customer_token}
{
  "rating": 5,
  "comment": "Excellent work! Professional and efficient service."
}
```

### 7. **Get Provider Reviews**
```bash
GET http://localhost:8080/api/reviews/{provider_id}
# Returns: { "providerId": "...", "averageRating": 5.0, "reviews": [...] }
```

### 8. **Health Check**
```bash
GET http://localhost:8080/health
# Should show all services healthy
```

## 🎯 Critical Validation Points

| Step | Validation | Expected Result |
|------|------------|-----------------|
| Login | JWT token received | `{ "token": "eyJ...", "user": {...} }` |
| Job Creation | Job ID returned | `{ "_id": "68ac...", "status": "open" }` |
| Job Accept | Status changed | `{ "status": "accepted", "tradesmanId": "..." }` |
| Job Complete | Status updated | `{ "status": "completed" }` |
| Review Submit | Review created | `{ "id": "guid", "message": "Review submitted" }` |
| Get Reviews | Reviews returned | `{ "averageRating": 5.0, "reviews": [1] }` |
| Health Check | All services up | `{ "status": "healthy", "services": {...} }` |

## 🔧 Environment Variables for Insomnia

```json
{
  "base_url": "http://localhost:8080",
  "customer_token": "eyJ... (from login)",
  "provider_token": "eyJ... (from login)", 
  "customer_id": "68ac... (from login)",
  "provider_id": "68ac... (from login)",
  "job_id": "68ac... (from job creation)"
}
```

## 🚨 Quick Troubleshooting

| Error | Cause | Solution |
|-------|-------|----------|
| 401 Unauthorized | Missing/invalid token | Re-login and update token |
| 404 Not Found | Wrong ID | Check environment variables |
| 503 Service Unavailable | Service down | `docker-compose up -d` |
| 400 Bad Request | Invalid data | Check request body format |
| 500 Internal Error | Service issue | Check service logs |

## 📊 Service Ports Quick Reference

- **Orchestrator**: http://localhost:8080 (Main API Gateway)
- **User Management**: http://localhost:3000
- **Posting Discovery**: http://localhost:3001  
- **Job Interaction**: http://localhost:3002
- **Feedback Service**: http://localhost:3003 ⭐
- **MongoDB**: localhost:27017
- **PostgreSQL**: localhost:5432

## 🎉 Success Indicators

✅ **All 8 core requests complete with 2xx status**  
✅ **JWT authentication works across services**  
✅ **Job workflow progresses correctly**  
✅ **Reviews are stored and retrievable**  
✅ **GUID conversion works seamlessly**  
✅ **All services show healthy in health check**

**This validates your complete microservices ecosystem!** 🚀

# RepairO Express Orchestrator

A lightweight Express.js orchestrator that coordinates between the User Management and Posting Discovery microservices, providing unified API endpoints and complex data aggregation.

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Client Apps   │    │   Orchestrator   │    │  Microservices  │
│                 │◄──►│   (Port 8080)    │◄──►│                 │
│ - Web Apps      │    │                  │    │ - User Mgmt     │
│ - Mobile Apps   │    │ - Proxy Routes   │    │   (Port 3000)   │
│ - API Clients   │    │ - Orchestrated   │    │ - Posting Disc  │
│                 │    │   Routes         │    │   (Port 3001)   │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Running User Management service (port 3000)
- Running Posting Discovery service (port 3001)

### Installation

```bash
# Navigate to orchestrator directory
cd orchestrator

# Install dependencies
npm install

# Start the orchestrator
npm run dev
```

### Environment Variables

Create a `.env` file in the orchestrator directory:

```env
# Orchestrator Configuration
ORCHESTRATOR_PORT=8080
NODE_ENV=development

# Microservice URLs
USER_MANAGEMENT_URL=http://localhost:3000
POSTING_DISCOVERY_URL=http://localhost:3001

# Security
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:3002
```

## 📡 API Endpoints

### Health & Status
- `GET /health` - Health check for orchestrator and all services
- `GET /api/status` - Detailed status of each microservice
- `GET /` - API documentation and endpoint overview

### Proxy Routes (Direct to Microservices)

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

#### User Management
- `GET /api/users/profile` - Get user profile (authenticated)
- `PUT /api/users/profile` - Update user profile (authenticated)
- `GET /api/users/:userId` - Get user by ID (authenticated)

#### Job Management
- `GET /api/jobs` - Get all jobs
- `GET /api/jobs/:jobId` - Get job by ID
- `POST /api/jobs` - Create job (authenticated)
- `PUT /api/jobs/:jobId` - Update job (authenticated)
- `DELETE /api/jobs/:jobId` - Delete job (authenticated)
- `GET /api/jobs/search` - Search jobs
- `GET /api/jobs/user/:userId` - Get user's jobs (authenticated)

### Orchestrated Routes (Combined Data)

#### User Profiles with Jobs
- `GET /api/orchestrated/user-profile/:userId` - Get user profile with their job postings
- `GET /api/orchestrated/service-provider-profile/:providerId` - Get service provider profile with jobs

#### Enhanced Job Operations
- `GET /api/orchestrated/search-jobs` - Search jobs with provider information
- `POST /api/orchestrated/jobs` - Create job with user validation
- `GET /api/orchestrated/jobs-with-providers` - Get all jobs with provider details

#### Dashboard
- `GET /api/orchestrated/dashboard` - Get user dashboard with stats and job postings

## 🔐 Authentication

The orchestrator uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 📊 Example Usage

### 1. Register a User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "service_provider"
  }'
```

### 2. Login and Get Token
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 3. Create a Job Posting
```bash
curl -X POST http://localhost:8080/api/orchestrated/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "title": "Plumbing Repair",
    "description": "Need urgent plumbing repair",
    "category": "plumbing",
    "location": "New York",
    "budget": 150
  }'
```

### 4. Get User Dashboard
```bash
curl -X GET http://localhost:8080/api/orchestrated/dashboard \
  -H "Authorization: Bearer <your-token>"
```

### 5. Search Jobs with Provider Info
```bash
curl -X GET "http://localhost:8080/api/orchestrated/search-jobs?category=plumbing&location=New%20York"
```

## 🛠️ Features

### ✅ Proxy Functionality
- Direct forwarding to microservices
- Request/response transformation
- Error handling and retry logic

### ✅ Orchestrated Operations
- Data aggregation from multiple services
- Complex business logic coordination
- Enhanced responses with related data

### ✅ Security
- JWT token validation
- Rate limiting
- CORS protection
- Helmet security headers

### ✅ Reliability
- Health checks for all services
- Retry mechanism with exponential backoff
- Graceful error handling
- Service status monitoring

### ✅ Performance
- Response compression
- Request logging
- Efficient data aggregation

## 🔧 Configuration

### Service Configuration
Edit `config/services.js` to modify:
- Service URLs and ports
- Timeout settings
- Retry configurations
- Health check endpoints

### Orchestrator Configuration
Edit `config/services.js` to modify:
- CORS settings
- Rate limiting rules
- JWT configuration
- Port settings

## 🚨 Error Handling

The orchestrator provides comprehensive error handling:

- **Service Unavailable**: Returns 503 when microservices are down
- **Authentication Errors**: Returns 401/403 for invalid tokens
- **Validation Errors**: Returns 400 for invalid requests
- **Internal Errors**: Returns 500 with optional debug info

## 📈 Monitoring

### Health Checks
```bash
# Check orchestrator health
curl http://localhost:8080/health

# Check individual service status
curl http://localhost:8080/api/status
```

### Logs
The orchestrator logs all requests and errors. In development mode, logs are verbose. In production, use structured logging.

## 🚀 Deployment

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 8080
CMD ["npm", "start"]
```

## 🔗 Integration

### With Frontend Applications
```javascript
const API_BASE = 'http://localhost:8080/api';

// Register user
const register = async (userData) => {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  return response.json();
};

// Get user dashboard
const getDashboard = async (token) => {
  const response = await fetch(`${API_BASE}/orchestrated/dashboard`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return response.json();
};
```

### With API Testing Tools
Import this collection into Insomnia or Postman:

```json
{
  "name": "RepairO Orchestrator",
  "baseUrl": "http://localhost:8080",
  "endpoints": [
    { "method": "GET", "path": "/health" },
    { "method": "POST", "path": "/api/auth/register" },
    { "method": "POST", "path": "/api/auth/login" },
    { "method": "GET", "path": "/api/orchestrated/dashboard" }
  ]
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

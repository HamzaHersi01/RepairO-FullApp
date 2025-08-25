# RepairO Microservices Platform

A comprehensive microservices platform for connecting service providers with customers, featuring user management, job posting, and discovery capabilities.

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

## 🚀 Quick Start with Docker

### Prerequisites
- Docker & Docker Compose
- Git

### 1. Start All Services

```bash
# Start all services with Docker Compose
./docker-start.sh
```

### 2. Stop All Services

```bash
# Stop all services
./docker-stop.sh
```

### 3. Manual Docker Commands

```bash
# Build and start services
docker-compose up --build -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# View running containers
docker-compose ps
```

## 📡 Service Overview

### 🔐 User Management Service (Port 3000)
Handles user authentication, registration, and profile management.

**Key Features:**
- User registration and authentication
- JWT token management
- User profile management
- Service provider profiles
- Role-based access control

**Endpoints:**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### 📋 Posting Discovery Service (Port 3001)
Manages job postings, search, and discovery functionality.

**Key Features:**
- Job posting creation and management
- Advanced job search and filtering
- Location-based job discovery
- Category-based organization
- Job status tracking

**Endpoints:**
- `GET /api/jobs` - Get all jobs
- `POST /api/jobs` - Create job posting
- `GET /api/jobs/search` - Search jobs
- `GET /api/jobs/:id` - Get specific job

### 🎯 Express Orchestrator (Port 8080)
Coordinates between microservices and provides unified API endpoints.

**Key Features:**
- **Proxy Routes**: Direct forwarding to microservices
- **Orchestrated Routes**: Combined data from multiple services
- **Authentication**: JWT token validation and forwarding
- **Health Monitoring**: Service status and health checks
- **Error Handling**: Comprehensive error management

**Endpoints:**
- `GET /health` - Health check for all services
- `GET /api/status` - Detailed service status
- `GET /api/orchestrated/dashboard` - User dashboard with stats
- `GET /api/orchestrated/jobs-with-providers` - Jobs with provider info

## 🔐 Authentication

All services use JWT tokens for authentication. Include the token in the Authorization header:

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

## 🛠️ Development

### Docker Commands

```bash
# Start all services
./docker-start.sh

# Stop all services
./docker-stop.sh

# View logs for all services
docker-compose logs -f

# View logs for specific service
docker-compose logs -f user-management
docker-compose logs -f posting-discovery
docker-compose logs -f orchestrator

# Restart a specific service
docker-compose restart user-management

# Rebuild and restart services
docker-compose up --build -d
```

### Health Checks

```bash
# Check orchestrator health
curl http://localhost:8080/health

# Check individual services
curl http://localhost:3000
curl http://localhost:3001/health

# Check service status via Docker
docker-compose ps
```

## 🔧 Configuration

### Environment Variables

The Docker Compose setup includes all necessary environment variables. Key configurations:

**MongoDB:**
- Database: `repairo-users` and `repairo-jobs`
- Username: `admin`
- Password: `password123`

**Services:**
- User Management: `http://localhost:3000`
- Posting Discovery: `http://localhost:3001`
- Orchestrator: `http://localhost:8080`

### Custom Configuration

To customize the setup, edit the `docker-compose.yml` file:

```yaml
environment:
  JWT_SECRET: your-custom-jwt-secret
  MONGODB_URI: your-custom-mongodb-uri
```

## 📈 Monitoring & Logs

### Health Endpoints
- **Orchestrator**: `http://localhost:8080/health`
- **User Management**: `http://localhost:3000`
- **Posting Discovery**: `http://localhost:3001/health`

### Service Status
```bash
curl http://localhost:8080/api/status
```

### Docker Logs
```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f orchestrator
docker-compose logs -f user-management
docker-compose logs -f posting-discovery
```

## 🚀 Deployment

### Production Deployment

1. **Set up environment variables:**
   ```bash
   export JWT_SECRET=your-production-jwt-secret
   export MONGODB_URI=your-production-mongodb-uri
   ```

2. **Deploy with Docker Compose:**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

### Scaling

The architecture supports horizontal scaling:

```bash
# Scale specific services
docker-compose up -d --scale user-management=3
docker-compose up -d --scale posting-discovery=2
```

## 🔗 API Testing

### Insomnia/Postman Collection
Import this collection for testing:

```json
{
  "name": "RepairO API",
  "baseUrl": "http://localhost:8080",
  "endpoints": [
    { "method": "GET", "path": "/health" },
    { "method": "POST", "path": "/api/auth/register" },
    { "method": "POST", "path": "/api/auth/login" },
    { "method": "GET", "path": "/api/orchestrated/dashboard" },
    { "method": "POST", "path": "/api/orchestrated/jobs" },
    { "method": "GET", "path": "/api/orchestrated/jobs-with-providers" }
  ]
}
```

## 🚨 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Check what's using the ports
   lsof -i :3000
   lsof -i :3001
   lsof -i :8080
   lsof -i :27017
   ```

2. **Docker Issues**
   ```bash
   # Check Docker status
   docker info
   docker-compose ps
   
   # Restart Docker
   sudo systemctl restart docker
   ```

3. **Service Communication Issues**
   ```bash
   # Check service logs
   docker-compose logs orchestrator
   docker-compose logs user-management
   docker-compose logs posting-discovery
   
   # Check network connectivity
   docker network ls
   docker network inspect new_repairo-network
   ```

4. **Database Issues**
   ```bash
   # Check MongoDB logs
   docker-compose logs mongodb
   
   # Access MongoDB shell
   docker-compose exec mongodb mongosh
   ```

### Reset Everything

```bash
# Stop and remove everything
docker-compose down -v --rmi all

# Remove all containers and images
docker system prune -a

# Start fresh
./docker-start.sh
```

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

#!/bin/bash

# RepairO Docker Startup Script

echo "🐳 Starting RepairO Microservices with Docker Compose..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Check if Docker daemon is running
if ! docker info &> /dev/null; then
    echo "❌ Docker daemon is not running. Please start Docker first."
    exit 1
fi

# Stop any existing containers
echo "🛑 Stopping any existing containers..."
docker-compose down

# Build and start services
echo "🔨 Building and starting services..."
docker-compose up --build -d

# Wait for services to start
echo "⏳ Waiting for services to start..."
sleep 10

# Check service status
echo "📊 Checking service status..."
docker-compose ps

# Test health endpoints
echo "🏥 Testing health endpoints..."

# Test MongoDB
if curl -s http://localhost:27017 > /dev/null; then
    echo "✅ MongoDB is running on port 27017"
else
    echo "❌ MongoDB is not responding on port 27017"
fi

# Test User Management
if curl -s http://localhost:3000 > /dev/null; then
    echo "✅ User Management is running on port 3000"
else
    echo "❌ User Management is not responding on port 3000"
fi

# Test Posting Discovery
if curl -s http://localhost:3001/health > /dev/null; then
    echo "✅ Posting Discovery is running on port 3001"
else
    echo "❌ Posting Discovery is not responding on port 3001"
fi

# Test Orchestrator
if curl -s http://localhost:8080/health > /dev/null; then
    echo "✅ Orchestrator is running on port 8080"
else
    echo "❌ Orchestrator is not responding on port 8080"
fi

echo ""
echo "🎉 RepairO Microservices are now running!"
echo ""
echo "🔗 Service URLs:"
echo "   - MongoDB: localhost:27017"
echo "   - User Management: http://localhost:3000"
echo "   - Posting Discovery: http://localhost:3001"
echo "   - Orchestrator: http://localhost:8080"
echo ""
echo "📋 Useful Commands:"
echo "   - View logs: docker-compose logs -f"
echo "   - Stop services: docker-compose down"
echo "   - Restart services: docker-compose restart"
echo "   - View containers: docker-compose ps"
echo ""
echo "🧪 Test the API:"
echo "   curl http://localhost:8080/health"

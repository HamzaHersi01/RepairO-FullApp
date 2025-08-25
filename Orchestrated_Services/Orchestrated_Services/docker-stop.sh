#!/bin/bash

# RepairO Docker Stop Script

echo "🛑 Stopping RepairO Microservices..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed."
    exit 1
fi

# Stop and remove containers
echo "🔄 Stopping containers..."
docker-compose down

# Remove volumes (optional - uncomment if you want to clear data)
# echo "🗑️  Removing volumes..."
# docker-compose down -v

# Remove images (optional - uncomment if you want to clear images)
# echo "🗑️  Removing images..."
# docker-compose down --rmi all

echo "✅ All RepairO services stopped successfully!"
echo ""
echo "💡 To start services again, run: ./docker-start.sh"

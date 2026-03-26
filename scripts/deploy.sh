#!/bin/bash
set -e

echo "🚀 Deploying Apex Exchange..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

# Configuration
DEPLOY_ENV=${1:-production}
BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo -e "${BLUE}Environment: $DEPLOY_ENV${NC}"

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Backup current container state
echo -e "${BLUE}Creating backup...${NC}"
docker compose -f docker-compose.prod.yml ps -a > "$BACKUP_DIR/containers_$TIMESTAMP.log" || true

# Pull latest image
echo -e "${BLUE}Pulling latest image...${NC}"
docker compose -f docker-compose.prod.yml pull

# Stop old container
echo -e "${BLUE}Stopping old container...${NC}"
docker compose -f docker-compose.prod.yml down || true

# Start new container
echo -e "${BLUE}Starting new container...${NC}"
docker compose -f docker-compose.prod.yml up -d

# Wait for health check
echo -e "${BLUE}Waiting for container to be healthy...${NC}"
sleep 10

# Verify deployment
if docker compose -f docker-compose.prod.yml ps | grep -q "healthy"; then
    echo -e "${GREEN}✓ Deployment successful!${NC}"
    exit 0
else
    echo -e "${RED}✗ Deployment failed! Check logs:${NC}"
    docker compose -f docker-compose.prod.yml logs
    exit 1
fi

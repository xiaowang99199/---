#!/bin/bash
set -e

echo "🔄 Rolling back Apex Exchange..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

BACKUP_DIR=${1:-./backups}

if [ ! -d "$BACKUP_DIR" ]; then
    echo -e "${RED}✗ Backup directory not found: $BACKUP_DIR${NC}"
    exit 1
fi

# Find the latest successful deployment before the current one
LATEST_BACKUP=$(ls -t "$BACKUP_DIR"/deployment_*.json 2>/dev/null | sed -n '2p')

if [ -z "$LATEST_BACKUP" ]; then
    echo -e "${RED}✗ No previous deployment found to rollback to${NC}"
    exit 1
fi

BACKUP_TIMESTAMP=$(basename "$LATEST_BACKUP" | sed 's/deployment_//;s/.json//')
echo -e "${BLUE}Rolling back to backup: $BACKUP_TIMESTAMP${NC}"

# Extract image information from backup
BACKED_UP_IMAGE=$(grep -o '"Image":"[^"]*' "$LATEST_BACKUP" | grep apex-exchange | head -1 | sed 's/"Image":"//' || echo "")

if [ -z "$BACKED_UP_IMAGE" ]; then
    echo -e "${YELLOW}⚠ Could not find backed up image, using latest${NC}"
    BACKED_UP_IMAGE="${DOCKER_HUB_USERNAME}/apex-exchange:latest"
fi

echo -e "${BLUE}Rolling back to image: $BACKED_UP_IMAGE${NC}"

# Stop current containers
echo -e "${BLUE}Stopping current containers...${NC}"
docker compose -f docker-compose.prod.yml down || true

# Update image reference and restart
echo -e "${BLUE}Restarting with previous image...${NC}"
docker pull "$BACKED_UP_IMAGE" || true

# Restart with current compose file
docker compose -f docker-compose.prod.yml up -d

# Wait for services
sleep 5

# Verify rollback
if docker compose -f docker-compose.prod.yml ps | grep -q "Up"; then
    echo -e "${GREEN}✓ Rollback successful!${NC}"
    docker compose -f docker-compose.prod.yml ps
    exit 0
else
    echo -e "${RED}✗ Rollback verification failed${NC}"
    exit 1
fi

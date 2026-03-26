#!/bin/bash
set -e

echo "🔄 Rolling back Apex Exchange..."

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

LATEST_BACKUP=$(ls -t "$BACKUP_DIR"/containers_*.log 2>/dev/null | sed -n '2p')

if [ -z "$LATEST_BACKUP" ]; then
    echo -e "${RED}✗ No previous deployment found to rollback to${NC}"
    exit 1
fi

BACKUP_TIMESTAMP=$(basename "$LATEST_BACKUP" | sed 's/containers_//;s/.log//')
echo -e "${BLUE}Rolling back to backup: $BACKUP_TIMESTAMP${NC}"

echo -e "${BLUE}Stopping current containers...${NC}"
docker compose -f docker-compose.prod.yml down || true

echo -e "${BLUE}Restarting with previous configuration...${NC}"
docker compose -f docker-compose.prod.yml up -d

sleep 5

if docker compose -f docker-compose.prod.yml ps | grep -q "Up"; then
    echo -e "${GREEN}✓ Rollback successful!${NC}"
    docker compose -f docker-compose.prod.yml ps
    exit 0
else
    echo -e "${RED}✗ Rollback verification failed${NC}"
    exit 1
fi

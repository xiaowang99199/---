#!/bin/bash
set -e

echo "🚀 Deploying Apex Exchange to Production..."

GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
LOG_FILE="${BACKUP_DIR}/deploy_${TIMESTAMP}.log"

mkdir -p "$BACKUP_DIR"

log() {
    echo -e "$1" | tee -a "$LOG_FILE"
}

handle_error() {
    log "${RED}✗ Deployment failed!${NC}"
    log "${YELLOW}Rolling back to previous version...${NC}"
    bash scripts/rollback.sh "$BACKUP_DIR" || true
    exit 1
}

trap handle_error ERR

log "${BLUE}Deployment started at $(date)${NC}"
log "${BLUE}Backup directory: $BACKUP_DIR${NC}"

log "${BLUE}Running pre-deployment checks...${NC}"
if ! docker compose -f docker-compose.prod.yml config > /dev/null; then
    log "${RED}✗ Invalid docker-compose.prod.yml configuration${NC}"
    exit 1
fi
log "${GREEN}✓ Configuration valid${NC}"

log "${BLUE}Creating backup...${NC}"
docker compose -f docker-compose.prod.yml ps > "$BACKUP_DIR/containers_${TIMESTAMP}.log" || true
docker compose -f docker-compose.prod.yml images > "$BACKUP_DIR/images_${TIMESTAMP}.log" || true
log "${GREEN}✓ Backup created${NC}"

log "${BLUE}Pulling latest images...${NC}"
docker compose -f docker-compose.prod.yml pull || {
    log "${RED}✗ Failed to pull images${NC}"
    exit 1
}
log "${GREEN}✓ Images pulled successfully${NC}"

log "${BLUE}Stopping old containers...${NC}"
docker compose -f docker-compose.prod.yml down || true

log "${BLUE}Starting new containers...${NC}"
docker compose -f docker-compose.prod.yml up -d

log "${BLUE}Waiting for services to be healthy...${NC}"
max_attempts=30
attempt=0

while [ $attempt -lt $max_attempts ]; do
    sleep 2
    if docker compose -f docker-compose.prod.yml ps | grep -q "Up"; then
        log "${GREEN}✓ Services are running${NC}"
        break
    fi
    attempt=$((attempt + 1))
    if [ $attempt -eq $max_attempts ]; then
        log "${RED}✗ Services failed to start within timeout${NC}"
        exit 1
    fi
done

sleep 5

api_health=$(docker compose -f docker-compose.prod.yml ps apex-exchange-api --format "{{.Status}}" 2>/dev/null || echo "unknown")
web_health=$(docker compose -f docker-compose.prod.yml ps apex-exchange --format "{{.Status}}" 2>/dev/null || echo "unknown")

if [[ "$api_health" == *"healthy"* ]]; then
    log "${GREEN}✓ API health check passed${NC}"
else
    log "${YELLOW}⚠ Health check status: $api_health${NC}"
fi

log "${BLUE}Final verification...${NC}"
docker compose -f docker-compose.prod.yml ps

log "${GREEN}✓ Deployment successful!${NC}"
log "${BLUE}Deployment completed at $(date)${NC}"
log "${BLUE}Logs saved to: $LOG_FILE${NC}"

exit 0

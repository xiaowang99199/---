#!/bin/bash
set -e

echo "🚀 Deploying Apex Exchange to Production..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
LOG_FILE="${BACKUP_DIR}/deploy_${TIMESTAMP}.log"

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Logging function
log() {
    echo -e "$1" | tee -a "$LOG_FILE"
}

# Error handler
handle_error() {
    log "${RED}✗ Deployment failed!${NC}"
    log "${YELLOW}Rolling back to previous version...${NC}"
    bash scripts/rollback.sh "$BACKUP_DIR" || true
    exit 1
}

trap handle_error ERR

log "${BLUE}Deployment started at $(date)${NC}"
log "${BLUE}Backup directory: $BACKUP_DIR${NC}"

# Pre-deployment checks
log "${BLUE}Running pre-deployment checks...${NC}"
if ! docker compose -f docker-compose.prod.yml config > /dev/null; then
    log "${RED}✗ Invalid docker-compose.prod.yml configuration${NC}"
    exit 1
fi
log "${GREEN}✓ Configuration valid${NC}"

# Backup current state
log "${BLUE}Creating backup...${NC}"
docker compose -f docker-compose.prod.yml ps > "$BACKUP_DIR/containers_${TIMESTAMP}.log" || true
docker compose -f docker-compose.prod.yml images > "$BACKUP_DIR/images_${TIMESTAMP}.log" || true
docker image inspect $(docker compose -f docker-compose.prod.yml images -q apex-exchange 2>/dev/null || echo "none") > "$BACKUP_DIR/image_${TIMESTAMP}.json" 2>/dev/null || true
log "${GREEN}✓ Backup created${NC}"

# Pull latest images
log "${BLUE}Pulling latest images...${NC}"
docker compose -f docker-compose.prod.yml pull || {
    log "${RED}✗ Failed to pull images${NC}"
    exit 1
}
log "${GREEN}✓ Images pulled successfully${NC}"

# Perform deployment
log "${BLUE}Stopping old containers...${NC}"
docker compose -f docker-compose.prod.yml down || true

log "${BLUE}Starting new containers...${NC}"
docker compose -f docker-compose.prod.yml up -d

# Wait for services to be healthy
log "${BLUE}Waiting for services to be healthy...${NC}"
max_attempts=30
attempt=0

while [ $attempt -lt $max_attempts ]; do
    sleep 2
    
    # Check if both services are running
    if docker compose -f docker-compose.prod.yml ps | grep -q "Up"; then
        api_status=$(docker compose -f docker-compose.prod.yml ps apex-exchange-api --format "{{.State}}" 2>/dev/null || echo "")
        web_status=$(docker compose -f docker-compose.prod.yml ps apex-exchange --format "{{.State}}" 2>/dev/null || echo "")
        
        if [ "$api_status" = "Up" ] && [ "$web_status" = "Up" ]; then
            log "${GREEN}✓ Services are running${NC}"
            break
        fi
    fi
    
    attempt=$((attempt + 1))
    if [ $attempt -eq $max_attempts ]; then
        log "${RED}✗ Services failed to start within timeout${NC}"
        exit 1
    fi
done

# Health check verification
log "${BLUE}Verifying health checks...${NC}"
sleep 5

api_health=$(docker compose -f docker-compose.prod.yml ps apex-exchange-api --format "{{.Status}}" 2>/dev/null || echo "unknown")
web_health=$(docker compose -f docker-compose.prod.yml ps apex-exchange --format "{{.Status}}" 2>/dev/null || echo "unknown")

if [[ "$api_health" == *"healthy"* ]] && [[ "$web_health" == *"healthy"* ]]; then
    log "${GREEN}✓ All health checks passed${NC}"
else
    log "${YELLOW}⚠ Health check status: API=$api_health, Web=$web_health${NC}"
fi

# Final verification
log "${BLUE}Running final verification...${NC}"
docker compose -f docker-compose.prod.yml ps

# Save deployment record
echo "{
  \"timestamp\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\",
  \"status\": \"success\",
  \"backup_dir\": \"$BACKUP_DIR\",
  \"backup_timestamp\": \"$TIMESTAMP\",
  \"docker_version\": \"$(docker --version)\",
  \"containers\": $(docker compose -f docker-compose.prod.yml ps --format json)
}" > "$BACKUP_DIR/deployment_${TIMESTAMP}.json"

log "${GREEN}✓ Deployment successful!${NC}"
log "${BLUE}Deployment completed at $(date)${NC}"
log "${BLUE}Logs saved to: $LOG_FILE${NC}"

exit 0

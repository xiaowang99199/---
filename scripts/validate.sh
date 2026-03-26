#!/bin/bash
set -e

echo "🔍 Pre-deployment validation..."

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

ERRORS=0

# Check Docker is running
echo "Checking Docker daemon..."
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}✗ Docker daemon is not running${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ Docker daemon is running${NC}"
fi

# Check docker-compose files exist
echo "Checking docker-compose files..."
for file in docker-compose.yml docker-compose.prod.yml docker-compose.staging.yml; do
    if [ ! -f "$file" ]; then
        echo -e "${RED}✗ Missing: $file${NC}"
        ERRORS=$((ERRORS + 1))
    else
        if ! docker compose -f "$file" config > /dev/null 2>&1; then
            echo -e "${RED}✗ Invalid: $file${NC}"
            ERRORS=$((ERRORS + 1))
        else
            echo -e "${GREEN}✓ Valid: $file${NC}"
        fi
    fi
done

# Check Dockerfile
echo "Checking Dockerfile..."
if [ ! -f "Dockerfile" ]; then
    echo -e "${RED}✗ Dockerfile not found${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ Dockerfile exists${NC}"
fi

# Check nginx config
echo "Checking nginx configuration..."
if [ ! -f "nginx.conf" ]; then
    echo -e "${RED}✗ nginx.conf not found${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ nginx.conf exists${NC}"
fi

# Check package files
echo "Checking dependencies..."
if [ ! -f "package.json" ]; then
    echo -e "${RED}✗ package.json not found${NC}"
    ERRORS=$((ERRORS + 1))
else
    if [ ! -f "package-lock.json" ]; then
        echo -e "${YELLOW}⚠ package-lock.json not found (should commit this)${NC}"
    else
        echo -e "${GREEN}✓ Dependencies files valid${NC}"
    fi
fi

# Check .dockerignore
echo "Checking .dockerignore..."
if [ ! -f ".dockerignore" ]; then
    echo -e "${YELLOW}⚠ .dockerignore not found (creates larger images)${NC}"
else
    echo -e "${GREEN}✓ .dockerignore exists${NC}"
fi

# Check Node.js version
echo "Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}⚠ Node.js not found locally (will use Docker)${NC}"
else
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}✓ Node.js $NODE_VERSION available${NC}"
fi

# Validate build
echo "Building Docker image..."
if ! docker compose build --no-cache 2>&1 | tail -5; then
    echo -e "${RED}✗ Build failed${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ Build successful${NC}"
fi

# Summary
echo ""
if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed! Ready for deployment.${NC}"
    exit 0
else
    echo -e "${RED}✗ Found $ERRORS error(s). Please fix before deploying.${NC}"
    exit 1
fi

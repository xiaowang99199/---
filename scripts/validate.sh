#!/bin/bash
set -e

echo "🔍 Pre-deployment validation..."

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

ERRORS=0

echo "Checking Docker daemon..."
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}✗ Docker daemon is not running${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ Docker daemon is running${NC}"
fi

echo "Checking docker-compose files..."
for file in docker-compose.yml docker-compose.prod.yml; do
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

echo "Checking Dockerfile..."
if [ ! -f "Dockerfile" ]; then
    echo -e "${RED}✗ Dockerfile not found${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ Dockerfile exists${NC}"
fi

echo "Checking nginx configuration..."
if [ ! -f "nginx.conf" ]; then
    echo -e "${RED}✗ nginx.conf not found${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ nginx.conf exists${NC}"
fi

echo "Checking dependencies..."
if [ ! -f "package.json" ]; then
    echo -e "${RED}✗ package.json not found${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✓ Dependencies files valid${NC}"
fi

echo ""
if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed! Ready for deployment.${NC}"
    exit 0
else
    echo -e "${RED}✗ Found $ERRORS error(s). Please fix before deploying.${NC}"
    exit 1
fi

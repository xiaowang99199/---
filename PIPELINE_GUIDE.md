# Apex Exchange Deployment Pipeline

Complete automated deployment pipeline for Apex Exchange with staging/production environments.

## Pipeline Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    GitHub Push Event                         │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        │              │              │
        ▼              ▼              ▼
    Build & Push   TypeScript Tests   Security Scan
       Docker      Unit Tests         Trivy Scan
       Image       Code Coverage      SARIF Report
        │              │              │
        └──────────────┼──────────────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
     Develop Branch              Main Branch
        │                             │
        ▼                             ▼
   Staging Deploy              Production Deploy
   (Auto)                       (With Approval)
   + Health Checks              + Deployment Status
   + Logs                       + Automatic Rollback
```

## GitHub Secrets Required

Configure these in your GitHub repository (Settings → Secrets and variables → Actions):

### Docker Hub
- `DOCKER_HUB_USERNAME`: Docker Hub account username
- `DOCKER_HUB_TOKEN`: Docker Hub access token (create in Account Settings)

### Staging Environment
- `DEPLOY_KEY_STAGING`: SSH private key for staging server
- `DEPLOY_HOST_STAGING`: Staging server hostname/IP
- `DEPLOY_USER_STAGING`: SSH user for staging
- `DEPLOY_PATH_STAGING`: Deployment directory on staging server
- `STAGING_URL`: Public URL of staging environment

### Production Environment
- `DEPLOY_KEY`: SSH private key for production server
- `DEPLOY_HOST`: Production server hostname/IP
- `DEPLOY_USER`: SSH user for production
- `DEPLOY_PATH`: Deployment directory on production server
- `PRODUCTION_URL`: Public URL of production environment

## Setup Instructions

### 1. GitHub Configuration

1. Go to your repository Settings → Secrets and variables → Actions
2. Add all required secrets (see above)
3. Go to Settings → Environments
4. Create `staging` and `production` environments
5. For production, enable "Required reviewers" for manual approval

### 2. Server Setup

On your deployment servers:

```bash
# Create deployment directory
mkdir -p /path/to/deployment
cd /path/to/deployment

# Clone repository
git clone https://github.com/your-org/apex-exchange.git .

# Create SSL directory (for HTTPS)
mkdir -p ssl

# Create backups directory
mkdir -p backups

# Make deployment scripts executable
chmod +x scripts/deploy-prod.sh scripts/rollback.sh scripts/validate.sh
```

### 3. SSH Key Setup

Generate SSH keys for deployment:

```bash
# On your local machine
ssh-keygen -t rsa -b 4096 -f ~/.ssh/apex-deploy -C "apex-exchange-deploy"

# Copy public key to servers
ssh-copy-id -i ~/.ssh/apex-deploy.pub user@production-server
ssh-copy-id -i ~/.ssh/apex-deploy.pub user@staging-server

# Add private key to GitHub secrets (entire file contents)
cat ~/.ssh/apex-deploy
```

### 4. Verify Deployment Paths

Ensure these directories exist on each server with proper permissions:

```bash
# On deployment server
ls -la /path/to/deployment
# Should show: docker-compose.prod.yml, docker-compose.staging.yml, scripts/, etc.

# Test SSH access
ssh -i ~/.ssh/apex-deploy user@server "ls -la /path/to/deployment"
```

## Deployment Workflow

### Automatic Deployments

**Develop → Staging** (Automatic)
```
1. Push to develop branch
2. GitHub Actions builds image:staging
3. Tests run
4. Security scan runs
5. Auto-deploys to staging with docker-compose.staging.yml
6. Health checks verify deployment
```

**Main → Production** (Manual Approval Required)
```
1. Push to main branch
2. GitHub Actions builds image:latest
3. Tests run
4. Security scan runs
5. Waits for approval in GitHub environment
6. Admin reviews and approves
7. Auto-deploys to production
8. Creates GitHub deployment record
9. Monitors health checks
```

### Manual Deployments

**Trigger manual deployment via GitHub UI:**

1. Go to Actions → Deploy Pipeline
2. Click "Run workflow"
3. Select environment (staging/production)
4. Workflow executes immediately

**Deploy from server directly:**

```bash
# Staging
cd /path/to/deployment
bash scripts/validate.sh  # Pre-deployment checks
docker compose -f docker-compose.staging.yml pull
docker compose -f docker-compose.staging.yml up -d

# Production
cd /path/to/deployment
bash scripts/validate.sh  # Pre-deployment checks
bash scripts/deploy-prod.sh
```

## Monitoring & Verification

### Check Deployment Status

```bash
# View running containers
docker compose -f docker-compose.prod.yml ps

# View application logs
docker compose -f docker-compose.prod.yml logs -f apex-exchange
docker compose -f docker-compose.prod.yml logs -f apex-exchange-api

# Check health status
docker compose -f docker-compose.prod.yml ps | grep health
```

### View Deployment History

```bash
# List all deployments
ls -lah backups/deployment_*.json

# View specific deployment
cat backups/deployment_20240115_143022.json | jq

# View deployment logs
cat backups/deploy_20240115_143022.log
```

### GitHub Actions Monitoring

- Go to Actions tab in your repository
- Click "Deploy Pipeline" workflow
- View real-time logs for each step
- Check deployment status in Deployments tab

## Rollback Procedures

### Automatic Rollback

If deployment fails:
1. Deployment script creates backups before starting
2. Any error triggers automatic rollback
3. Previous version is restored
4. GitHub deployment status set to "failure"

### Manual Rollback

```bash
# Rollback to previous version
cd /path/to/deployment
bash scripts/rollback.sh backups

# Rollback to specific version
DOCKER_HUB_USERNAME=<your-username> \
docker compose -f docker-compose.prod.yml \
  set image apex-exchange=<your-username>/apex-exchange:main-abc123def456 \
  up -d
```

## Pre-Deployment Validation

Run before any manual deployment:

```bash
cd /path/to/deployment
bash scripts/validate.sh
```

Checks:
- Docker daemon running
- docker-compose files valid
- Dockerfile exists
- nginx.conf present
- Dependencies complete
- Build succeeds

## Security Features

### Built-in Security

1. **Trivy Security Scan**: Scans Docker images for vulnerabilities
2. **Code Scanning**: TypeScript type checking prevents errors
3. **Health Checks**: Verify containers are healthy before marking deployment as successful
4. **Deployment Approvals**: Production requires manual approval
5. **SSH Key Authentication**: Secure server access
6. **Automated Backups**: Pre-deployment state saved

### Certificate Management

Place SSL certificates in `ssl/` directory:

```bash
# Production server
mkdir -p /path/to/deployment/ssl
cp /path/to/cert.pem /path/to/deployment/ssl/
cp /path/to/key.pem /path/to/deployment/ssl/
```

Update `nginx.conf`:
```nginx
server {
    listen 443 ssl http2;
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
}
```

## Troubleshooting

### Build Fails in GitHub Actions

**Problem**: Docker build fails in Actions but works locally

**Solutions**:
```bash
# Check Docker Hub credentials
docker login -u $DOCKER_HUB_USERNAME

# Verify buildx is available
docker buildx ls

# Check image size
docker image ls apex-exchange

# Review workflow logs in GitHub Actions tab
```

### Deployment Fails on Server

**Problem**: SSH connection fails or deployment stops

**Solutions**:
```bash
# Verify SSH access
ssh -i ~/.ssh/apex-deploy user@server "echo OK"

# Check deployment directory
ssh user@server "ls -la /path/to/deployment"

# Verify Docker is running
ssh user@server "docker ps"

# Check disk space
ssh user@server "df -h"
```

### Health Checks Failing

**Problem**: Containers start but health checks don't pass

**Solutions**:
```bash
# View container logs
docker compose -f docker-compose.prod.yml logs apex-exchange

# Check nginx is running
docker compose -f docker-compose.prod.yml exec apex-exchange nginx -t

# Verify API is responding
docker compose -f docker-compose.prod.yml exec apex-exchange-api curl http://localhost:3001/api/health

# Check container stats
docker stats apex-exchange
```

### Container Keeps Restarting

**Problem**: Container exits immediately

**Solutions**:
```bash
# View full logs
docker compose -f docker-compose.prod.yml logs --tail=50 apex-exchange

# Check exit code
docker compose -f docker-compose.prod.yml ps

# Inspect container
docker inspect <container-id> | grep -i "error\|state"

# Verify image exists
docker image ls | grep apex-exchange
```

## Performance & Optimization

### Build Caching

GitHub Actions uses layer caching:
- Subsequent builds are faster
- Cache invalidates on file changes
- Buildx stores cache in GitHub

### Image Optimization

Multi-stage build reduces image size:
- Build stage: full Node.js environment
- Production stage: lean nginx-alpine
- Final image: ~30MB vs ~500MB

### Logging Configuration

Logs are rotated to prevent disk space issues:
```yaml
logging:
  driver: "json-file"
  options:
    max-size: "10m"      # 10MB per log file
    max-file: "3"        # Keep 3 files max
```

## Maintenance Tasks

### Clean Up Old Deployments

```bash
# View backup space usage
du -sh backups/

# Remove deployments older than 30 days
find backups -name "deployment_*.json" -mtime +30 -delete
find backups -name "deploy_*.log" -mtime +30 -delete
```

### Update Workflow Secrets

```bash
# On GitHub:
1. Settings → Secrets and variables → Actions
2. Update DOCKER_HUB_TOKEN if regenerated
3. Update SSH keys if changed
```

### Monitor Disk Usage

```bash
# On deployment server
docker system df        # Show Docker resource usage
docker system prune -a  # Clean up unused images/containers
```

## Pipeline Configuration Files

### .github/workflows/deploy.yml
Main pipeline definition with build, test, and deploy stages.

### docker-compose.prod.yml
Production configuration with health checks and logging.

### docker-compose.staging.yml
Staging configuration with staging-specific settings.

### scripts/deploy-prod.sh
Production deployment with backups and health verification.

### scripts/rollback.sh
Automatic and manual rollback to previous deployment.

### scripts/validate.sh
Pre-deployment validation and configuration checks.

## Next Steps

1. **Configure GitHub Secrets**: Add all required secrets to repository
2. **Set Up Servers**: Install Docker and prepare deployment directories
3. **Test SSH Access**: Verify deployment user can access servers
4. **Create GitHub Environments**: Set up staging and production environments
5. **Run First Deploy**: Push to develop/main and monitor in Actions tab
6. **Configure SSL**: Add certificates to ssl/ directory
7. **Set Up Monitoring**: Configure alerts in your infrastructure

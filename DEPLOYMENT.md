# Deployment Pipeline Setup

## Overview
This pipeline provides automated builds, testing, and deployment for the Apex Exchange app.

## Components

### 1. GitHub Actions Workflow (.github/workflows/build-and-deploy.yml)
- **Build Stage**: Uses Docker Buildx to build multi-platform images and push to Docker Hub
- **Test Stage**: Runs TypeScript checks and application builds
- **Deploy Stage**: Automatically deploys to production on main branch pushes

### 2. Docker Compose Files

#### docker-compose.yml (Development)
Local development setup with hot reload and volume mounts.
```bash
docker compose up
```

#### docker-compose.dev.yml (Development with Watch)
Enhanced development with Docker's watch feature for instant rebuilds.
```bash
docker compose -f docker-compose.dev.yml up
```

#### docker-compose.prod.yml (Production)
Production deployment with health checks, logging, and SSL support.
```bash
docker compose -f docker-compose.prod.yml up -d
```

### 3. Deployment Script (scripts/deploy.sh)
Automated deployment with backups and health verification.
```bash
bash scripts/deploy.sh production
```

## Setup Instructions

### 1. GitHub Secrets Configuration
Add these secrets to your GitHub repository (Settings → Secrets and variables → Actions):

- `DOCKER_HUB_USERNAME`: Your Docker Hub username
- `DOCKER_HUB_TOKEN`: Docker Hub access token (create in Docker Hub settings)
- `DEPLOY_HOST`: Production server hostname/IP
- `DEPLOY_USER`: SSH user for deployment server
- `DEPLOY_KEY`: SSH private key for deployment (generate with `ssh-keygen -t rsa -b 4096`)
- `DEPLOY_PATH`: Path to deployment directory on server

### 2. Local Development

**Option A: Standard Development**
```bash
docker compose up
```
Access at http://localhost (dev server on port 5173)

**Option B: Development with Watch Mode**
```bash
docker compose -f docker-compose.dev.yml up
```
Auto-rebuilds on file changes.

### 3. Production Deployment

**Manual Deployment:**
```bash
# SSH into production server
ssh user@production-server

# Clone repository and deploy
cd /path/to/deployment
git clone https://github.com/your-org/apex-exchange.git
cd apex-exchange

# Create SSL directory (if using HTTPS)
mkdir -p ssl

# Deploy
bash scripts/deploy.sh production
```

**Automatic Deployment:**
Push to main branch → GitHub Actions builds → Tests run → Auto-deploys to production

## Monitoring & Logs

**View running containers:**
```bash
docker compose -f docker-compose.prod.yml ps
```

**View application logs:**
```bash
docker compose -f docker-compose.prod.yml logs -f apex-exchange
```

**Health check status:**
```bash
docker compose -f docker-compose.prod.yml ps | grep health
```

## SSL/TLS Setup

1. Place your SSL certificates in the `ssl/` directory
2. Update `nginx.conf` to enable HTTPS:
   ```nginx
   server {
       listen 443 ssl http2;
       ssl_certificate /etc/nginx/ssl/cert.pem;
       ssl_certificate_key /etc/nginx/ssl/key.pem;
       # ... rest of config
   }
   ```
3. Redeploy: `docker compose -f docker-compose.prod.yml up -d`

## Troubleshooting

**Build fails in GitHub Actions:**
- Check Docker Hub credentials in secrets
- Verify `docker buildx` is available
- Review workflow logs in GitHub Actions tab

**Deployment fails:**
- Check SSH key permissions: `chmod 600 ~/.ssh/deploy_key`
- Verify server connectivity: `ssh -i ~/.ssh/deploy_key user@host`
- Check deployment path exists: `ssh user@host ls /path/to/deployment`

**Container doesn't start:**
```bash
docker compose -f docker-compose.prod.yml logs apex-exchange
```

**Health check failing:**
- Verify nginx is running: `docker compose -f docker-compose.prod.yml exec apex-exchange nginx -t`
- Check port bindings: `docker compose -f docker-compose.prod.yml port apex-exchange`

## Rollback

Backups are created before each deployment in `./backups/`. To rollback:
```bash
docker compose -f docker-compose.prod.yml pull <previous-image-tag>
docker compose -f docker-compose.prod.yml up -d
```

## Next Steps

1. Set up GitHub secrets for your repository
2. Update `nginx.conf` with your domain/SSL configuration
3. Configure SSH access to your production server
4. Test the pipeline with a push to develop/main branch
5. Monitor logs after first production deployment

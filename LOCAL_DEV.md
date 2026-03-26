# Local Development Guide (mkcert + Docker)

## 1. Prerequisites

- Docker Desktop (with `docker compose`)
- Node.js 18+
- `mkcert`

Install mkcert on macOS:

```bash
brew install mkcert nss
mkcert -install
```

## 2. Generate local HTTPS certificate

Run from project root:

```bash
mkdir -p ssl
mkcert -cert-file ssl/server.crt -key-file ssl/server.key localhost 127.0.0.1 ::1
```

This project expects:

- `ssl/server.crt`
- `ssl/server.key`

## 3. Start full stack with Docker

```bash
docker compose up --build -d
docker compose ps
```

Services:

- Frontend + Nginx: `https://localhost`
- Backend API (internal): `http://apex-exchange-api:3001`
- Public API through Nginx: `https://localhost/api`

Health check:

```bash
curl -sk https://localhost/api/health
```

## 4. Stop services

```bash
docker compose down
```

## 5. Optional local non-Docker run

Frontend:

```bash
npm install
npm run dev
```

Backend:

```bash
cd server
npm install
npm run dev
```

## 6. Run tests

```bash
npm run test -- --run
```

## 7. Troubleshooting

- Browser says certificate is invalid:
  - Run `mkcert -install` again
  - Regenerate `ssl/server.crt` and `ssl/server.key`
  - Restart stack: `docker compose down && docker compose up -d`
- API returns 502 from Nginx:
  - Check backend container health: `docker compose ps`
  - Check backend logs: `docker compose logs apex-exchange-api --tail=100`
- Port conflict on `80` or `443`:
  - Stop local services using those ports before running compose.
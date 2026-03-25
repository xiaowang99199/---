# Build stage - Node.js with Alpine for minimal footprint
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency files first (leverages Docker layer caching)
COPY package*.json ./

# Install dependencies with --no-audit and include optional deps for Rollup
RUN npm ci --no-audit

# Copy source code and other files needed for build
COPY tsconfig.json tsconfig.node.json vite.config.ts postcss.config.js ./
COPY src ./src
COPY index.html ./

# Build the app
RUN npm run build

# Production stage - lightweight Nginx Alpine
FROM nginx:alpine

# Remove default Nginx config
RUN rm /etc/nginx/conf.d/default.conf

# Copy built app from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Nginx user already exists in the image
EXPOSE 80

# Health check to monitor container status
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]

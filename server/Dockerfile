FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit

COPY src ./src
COPY tsconfig.json ./tsconfig.json

RUN npm run build

FROM node:20-alpine AS runtime

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit

COPY --from=builder /app/dist ./dist

EXPOSE 3001

CMD ["npm", "run", "start"]
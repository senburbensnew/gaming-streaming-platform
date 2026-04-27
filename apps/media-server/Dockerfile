FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat ffmpeg

# Install dependencies
FROM base AS deps
COPY apps/media-server/package.json ./apps/media-server/
RUN npm install --prefix apps/media-server

# Build
FROM deps AS builder
COPY apps/media-server ./apps/media-server
RUN npm run build -w apps/media-server || (cd apps/media-server && npm run build)

# Production image
FROM base AS runner
ENV NODE_ENV=production
WORKDIR /app

COPY --from=builder /app/apps/media-server/dist ./apps/media-server/dist
COPY --from=builder /app/apps/media-server/package.json ./apps/media-server/package.json
COPY --from=deps /app/apps/media-server/node_modules ./apps/media-server/node_modules

WORKDIR /app/apps/media-server
EXPOSE 1935
EXPOSE 8000
CMD ["node", "dist/index.js"]

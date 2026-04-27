# CLAUDE.md — StreamHub Codebase Guide

## Project Overview

Full-stack Twitch-like gaming streaming platform. npm monorepo with three apps and one shared package.

```
apps/api           Express + Prisma + Socket.IO  (port 3001)
apps/media-server  Node Media Server RTMP→HLS    (RTMP:1935, HLS:8000)
apps/web           Next.js 14 App Router          (port 3000)
packages/shared    TypeScript types + socket event constants
```

## Development Commands

```bash
# Start infrastructure (required before dev)
docker compose up -d postgres redis

# Build shared package (required first time, auto-run by npm run dev)
npm run build -w packages/shared

# Start all services
npm run dev

# Database
npm run db:migrate    # run Prisma migrations
npm run db:seed       # seed categories
npm run db:studio     # Prisma Studio GUI
```

## Architecture Decisions

**RTMP → HLS pipeline**: Node Media Server receives RTMP from OBS, calls FFmpeg to transcode into 2-second HLS segments, serves them over HTTP. NMS fires `prePublish`/`donePublish` webhooks to the API, which sets `stream.isLive` and emits Socket.IO events to followers.

**Socket.IO rooms**: Each stream uses room `stream:{streamId}`. Viewers join on page load, leave on unmount. Chat messages and viewer count updates are scoped to this room. Redis adapter allows multiple API instances to share rooms.

**Viewer counts**: Tracked in Redis (`HINCRBY viewer_counts {streamId}`) on join/leave events, flushed to Postgres every 30 seconds to avoid write storms.

**JWT auth**: Short-lived access tokens (15 min) + long-lived refresh tokens (7 days) stored in the `RefreshToken` DB table. Refresh tokens are rotated on use and can be revoked server-side. Frontend stores tokens in localStorage via Zustand persist and auto-refreshes on 401 in the Axios interceptor (`apps/web/src/lib/api.ts`).

**Shared package must be built before the API or web app can run** — the `npm run dev` script in the root does this automatically. When making changes to `packages/shared`, run `npm run build -w packages/shared` again or keep `npm run dev -w packages/shared` running in a separate terminal.

## Key Files

| File | Purpose |
|------|---------|
| `apps/api/prisma/schema.prisma` | All data models — change here first |
| `apps/api/src/config/env.ts` | Zod-validated env — add new vars here |
| `apps/api/src/socket/chat.handler.ts` | Chat: rate limiting, HTML strip, broadcast |
| `apps/api/src/socket/viewer.handler.ts` | Viewer count: Redis HINCRBY + periodic Postgres sync |
| `apps/api/src/modules/streams/streams.service.ts` | `handlePublish`/`handleUnpublish` webhook handlers |
| `apps/media-server/src/index.ts` | NMS config + webhook callbacks |
| `apps/web/src/lib/api.ts` | Axios instance with auto token refresh on 401 |
| `apps/web/src/lib/socket.ts` | Socket.IO singleton (client-only) |
| `apps/web/src/store/auth.store.ts` | Zustand auth store (persisted to localStorage) |
| `apps/web/src/app/[username]/page.tsx` | Channel page — player + chat + follow |
| `apps/web/src/app/dashboard/page.tsx` | Streamer dashboard — key, settings, live stats |
| `packages/shared/src/constants/socket-events.ts` | All Socket.IO event name constants |

## Data Models (summary)

- **User** — id, username, email, passwordHash, chatColor, streamKey (unique RTMP key)
- **Stream** — 1:1 with User, isLive, title, viewerCount, categoryId
- **Category** — name, slug, coverUrl (seeded with 10 gaming categories)
- **Follow** — followerId + followingId unique pair
- **RefreshToken** — token, userId, expiresAt, revoked (enables server-side logout)

## Environment Files

- Root `.env` — shared by API and media-server in development
- `apps/web/.env.local` — Next.js `NEXT_PUBLIC_*` vars
- `apps/media-server/.env` — needs `FFMPEG_PATH` set to your local FFmpeg binary

## Common Gotchas

- **FFmpeg path on Windows**: must be absolute, e.g. `FFMPEG_PATH=C:\\ffmpeg\\bin\\ffmpeg.exe`
- **Port 1935 on Windows**: may need a firewall rule — `netsh advfirewall firewall add rule name="RTMP" dir=in action=allow protocol=TCP localport=1935`
- **Video.js SSR**: `StreamPlayer` uses `dynamic(() => import(...), { ssr: false })` — never import it directly in a server component
- **Socket.IO in Next.js**: the socket singleton in `lib/socket.ts` guards `typeof window !== 'undefined'` — do not call `getSocket()` outside `useEffect` or client components
- **Prisma in monorepo**: always run `prisma` commands from `apps/api/`, not the root

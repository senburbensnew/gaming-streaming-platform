# StreamHub — Gaming Streaming Platform

A full-stack Twitch-like live streaming platform built from scratch. Stream live gameplay with RTMP ingest, watch streams with HLS playback, chat in real time, follow channels, and manage your stream from a dedicated dashboard.

## Features

- **Live streaming** — RTMP ingest via OBS/Streamlabs → FFmpeg transcode → HLS playback in the browser
- **Real-time chat** — per-stream Socket.IO rooms with colored usernames, rate limiting, and auto-scroll
- **Viewer counts** — live updates broadcast to all viewers via Socket.IO + Redis
- **User authentication** — email/password register + login, JWT access tokens (15 min) with refresh token rotation (7 days), server-side revocation
- **Stream discovery** — browse all live streams, filter by category (Fortnite, Minecraft, Valorant, etc.)
- **Channel pages** — Twitch-style layout: video player on the left, docked chat on the right
- **Follow system** — follow channels, see live/offline status in the sidebar in real time
- **Streamer dashboard** — copy/regenerate stream key, update stream title + category, live viewer count + uptime
- **Docker support** — one-command production deploy with `docker compose up`

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, Zustand, Video.js |
| Backend API | Node.js, Express, TypeScript, Prisma ORM |
| Streaming | Node Media Server (RTMP ingest), FFmpeg (HLS transcode) |
| Real-time | Socket.IO 4 + Redis adapter (horizontal scaling ready) |
| Database | PostgreSQL 16 |
| Cache / Pub-Sub | Redis 7 |
| Containerization | Docker + Docker Compose |

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Browser                            │
│  Next.js 14 :3000          Socket.IO client             │
└──────────┬──────────────────────┬───────────────────────┘
           │ REST / HTTP          │ WebSocket
           ▼                      ▼
┌──────────────────────────────────────────────────────┐
│              Express API  :3001                       │
│  Auth · Users · Streams · Categories · Follows       │
│  Socket.IO server (chat + viewer counts)             │
└────────┬─────────────────────────┬───────────────────┘
         │ Prisma ORM              │ ioredis
         ▼                         ▼
    PostgreSQL :5432           Redis :6379

┌──────────────────────────────────────┐
│  Node Media Server (media-server)    │
│  RTMP ingest      :1935              │
│  → FFmpeg transcode → HLS segments  │
│  HLS delivery     :8000              │
│  Webhooks → API (publish/unpublish)  │
└──────────────────────────────────────┘
         ▲
         │  rtmp://localhost/live/{streamKey}
    OBS / Streamlabs / FFmpeg
```

## Project Structure

```
gaming-streaming-platform/
├── apps/
│   ├── api/                  # Express API + Socket.IO
│   │   ├── prisma/           # Schema + migrations + seed
│   │   └── src/
│   │       ├── modules/      # auth · users · streams · categories · follows
│   │       ├── socket/       # chat.handler · viewer.handler
│   │       └── config/       # env · prisma · redis
│   ├── media-server/         # Node Media Server (RTMP → HLS)
│   │   └── src/index.ts
│   └── web/                  # Next.js 14 App Router
│       └── src/
│           ├── app/          # pages: / · /browse · /categories · /[username] · /dashboard
│           ├── components/   # ui · layout · stream · chat · channel
│           ├── hooks/        # useChat · useViewerCount · useSocket
│           ├── lib/          # api (Axios) · socket (singleton)
│           └── store/        # auth.store (Zustand + persist)
└── packages/
    └── shared/               # TypeScript types + socket event constants
```

## Prerequisites

- **Node.js 20+**
- **Docker Desktop** (for PostgreSQL + Redis)
- **FFmpeg**
  - Windows: `winget install Gyan.FFmpeg`
  - macOS: `brew install ffmpeg`
  - Linux: `sudo apt install ffmpeg`

## Quick Start (Development)

```bash
# 1. Clone and install all workspace dependencies
git clone https://github.com/senburbensnew/gaming-streaming-platform.git
cd gaming-streaming-platform
npm install

# 2. Configure environment
cp .env.example .env
# Required: set FFMPEG_PATH in apps/media-server/.env
#   Windows: FFMPEG_PATH=C:\\ffmpeg\\bin\\ffmpeg.exe
#   Mac/Linux: FFMPEG_PATH=/usr/local/bin/ffmpeg

# 3. Start PostgreSQL + Redis
docker compose up -d postgres redis

# 4. Run database migration + seed (categories)
npm run db:migrate
npm run db:seed

# 5. Start all three services in parallel
npm run dev
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| API | http://localhost:3001 |
| HLS delivery | http://localhost:8000 |
| RTMP ingest | rtmp://localhost:1935/live/{streamKey} |

## Going Live

1. Register at **http://localhost:3000/register**
2. Go to **http://localhost:3000/dashboard** → copy your stream key
3. Open **OBS Studio** → Settings → Stream:
   - Service: `Custom`
   - Server: `rtmp://localhost/live`
   - Stream Key: *(paste from dashboard)*
4. Click **Start Streaming** in OBS
5. Visit `http://localhost:3000/{your-username}` to see the live stream

**Test without OBS** using FFmpeg to stream a test pattern:
```bash
ffmpeg -re -f lavfi -i testsrc=size=1280x720:rate=30 \
       -f lavfi -i sine=frequency=440 \
       -vcodec libx264 -preset ultrafast \
       -f flv rtmp://localhost/live/{your-streamKey}
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | — |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `JWT_ACCESS_SECRET` | Secret for access tokens (min 16 chars) | — |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens (min 16 chars) | — |
| `JWT_ACCESS_EXPIRES_IN` | Access token TTL | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL | `7d` |
| `WEBHOOK_SECRET` | Shared secret between NMS and API | — |
| `FFMPEG_PATH` | Absolute path to FFmpeg binary | `/usr/bin/ffmpeg` |
| `RTMP_PORT` | RTMP ingest port | `1935` |
| `HTTP_PORT` | HLS delivery port | `8000` |
| `CORS_ORIGIN` | Allowed origin for the API | `http://localhost:3000` |
| `NEXT_PUBLIC_API_URL` | API base URL (Next.js) | `http://localhost:3001` |
| `NEXT_PUBLIC_SOCKET_URL` | Socket.IO server URL | `http://localhost:3001` |
| `NEXT_PUBLIC_HLS_BASE_URL` | HLS delivery base URL | `http://localhost:8000` |

## Production (Docker Compose)

The `docker-compose.yml` includes service definitions for all four components:

```bash
cp .env.example .env
# Fill in JWT secrets, WEBHOOK_SECRET, and update NEXT_PUBLIC_* URLs

docker compose up -d          # builds + starts everything
docker compose exec api npx prisma migrate deploy
docker compose exec api npx ts-node prisma/seed.ts
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start all services in parallel (dev mode) |
| `npm run build` | Build all packages and apps |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:seed` | Seed categories |
| `npm run db:studio` | Open Prisma Studio |

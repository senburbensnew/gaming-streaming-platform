import 'dotenv/config';
import NodeMediaServer from 'node-media-server';
import axios from 'axios';
import path from 'path';
import fs from 'fs';

const RTMP_PORT = parseInt(process.env.RTMP_PORT || '1935');
const HTTP_PORT = parseInt(process.env.HTTP_PORT || '8000');
const HLS_PATH = process.env.HLS_PATH || path.join(__dirname, '..', 'media', 'hls');
const FFMPEG_PATH = process.env.FFMPEG_PATH || '/usr/bin/ffmpeg';
const API_URL = process.env.API_URL || 'http://localhost:3001';
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'dev-webhook-secret';

// Ensure HLS directory exists
fs.mkdirSync(HLS_PATH, { recursive: true });

const config = {
  rtmp: {
    port: RTMP_PORT,
    chunk_size: 60000,
    gop_cache: true,
    ping: 30,
    ping_timeout: 60,
  },
  http: {
    port: HTTP_PORT,
    mediaroot: path.dirname(HLS_PATH),
    allow_origin: '*',
  },
  trans: {
    ffmpeg: FFMPEG_PATH,
    tasks: [
      {
        app: 'live',
        hls: true,
        hlsFlags: '[hls_time=2:hls_list_size=3:hls_flags=delete_segments]',
        dash: false,
      },
    ],
  },
};

const nms = new NodeMediaServer(config);

nms.on('prePublish', async (id: string, streamPath: string) => {
  const streamKey = streamPath.split('/')[2];
  if (!streamKey) {
    const session = nms.getSession(id) as any;
    session?.reject?.();
    return;
  }

  try {
    const res = await axios.post(`${API_URL}/api/streams/webhook/publish`, {
      streamKey,
      secret: WEBHOOK_SECRET,
    });
    if (!res.data.authorized) {
      const session = nms.getSession(id) as any;
      session?.reject?.();
    } else {
      console.log(`Stream started: ${streamKey}`);
    }
  } catch (err) {
    console.error('Publish webhook error:', err);
    const session = nms.getSession(id) as any;
    session?.reject?.();
  }
});

nms.on('donePublish', async (_id: string, streamPath: string) => {
  const streamKey = streamPath.split('/')[2];
  if (!streamKey) return;

  try {
    await axios.post(`${API_URL}/api/streams/webhook/unpublish`, {
      streamKey,
      secret: WEBHOOK_SECRET,
    });
    console.log(`Stream ended: ${streamKey}`);
  } catch (err) {
    console.error('Unpublish webhook error:', err);
  }
});

nms.run();

console.log(`Media server running:`);
console.log(`  RTMP: rtmp://localhost:${RTMP_PORT}/live/{streamKey}`);
console.log(`  HLS:  http://localhost:${HTTP_PORT}/hls/live/{streamKey}/index.m3u8`);

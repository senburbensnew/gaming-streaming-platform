'use client';

import { useEffect, useRef } from 'react';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';
import type Player from 'video.js/dist/types/player';

interface Props {
  streamKey: string;
  isLive: boolean;
}

export function StreamPlayer({ streamKey, isLive }: Props) {
  const videoRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<Player | null>(null);

  const hlsUrl = `${process.env.NEXT_PUBLIC_HLS_BASE_URL || 'http://localhost:8000'}/hls/live/${streamKey}/index.m3u8`;

  useEffect(() => {
    if (!isLive || !videoRef.current) return;

    const videoEl = document.createElement('video-js');
    videoEl.classList.add('vjs-big-play-centered');
    videoRef.current.appendChild(videoEl);

    const player = videojs(videoEl, {
      autoplay: true,
      muted: true,
      controls: true,
      responsive: true,
      fluid: true,
      liveui: true,
      sources: [{ src: hlsUrl, type: 'application/x-mpegURL' }],
    });

    playerRef.current = player;

    return () => {
      if (playerRef.current && !playerRef.current.isDisposed()) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, [isLive, hlsUrl]);

  if (!isLive) {
    return (
      <div className="w-full aspect-video bg-stream-surface flex flex-col items-center justify-center gap-3">
        <span className="text-6xl">📺</span>
        <p className="text-stream-muted text-lg font-medium">Channel is offline</p>
        <p className="text-stream-muted text-sm">Check back later for a live stream</p>
      </div>
    );
  }

  return (
    <div className="w-full aspect-video bg-black">
      <div ref={videoRef} className="w-full h-full" />
    </div>
  );
}

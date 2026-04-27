import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'twitch-purple': '#9147ff',
        'twitch-purple-dark': '#772ce8',
        'stream-bg': '#0e0e10',
        'stream-surface': '#18181b',
        'stream-surface2': '#1f1f23',
        'stream-border': '#2d2d35',
        'stream-text': '#efeff1',
        'stream-muted': '#adadb8',
      },
    },
  },
  plugins: [],
};

export default config;

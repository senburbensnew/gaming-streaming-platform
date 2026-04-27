/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'static-cdn.jtvnw.net' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
    ],
  },
  transpilePackages: ['@streaming/shared'],
};

module.exports = nextConfig;

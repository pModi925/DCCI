import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  webpack(config, { isServer }) {
    // Workaround for Next.js 15.5 flight-manifest-plugin bug where a client
    // ConcatenatedModule assigned module ID 0 is skipped by `if (concatenatedModId)`.
    if (!isServer && config.optimization) {
      config.optimization.concatenateModules = false;
    }
    return config;
  },
};

export default nextConfig;

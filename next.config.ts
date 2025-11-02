import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
  devIndicators: false,
  images: {
    domains: [
      'https://qyqtvvvuvjfnwpkcpvbh.storage.supabase.co',
      'https://qyqtvvvuvjfnwpkcpvbh.supabase.co',
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'qyqtvvvuvjfnwpkcpvbh.storage.supabase.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'qyqtvvvuvjfnwpkcpvbh.supabase.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;

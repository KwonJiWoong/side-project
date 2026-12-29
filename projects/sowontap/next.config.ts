import type { NextConfig } from 'next';

// 정적 내보내기: npm run build → out/ 폴더를 S3에 그대로 올림
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;

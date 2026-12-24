import type { NextConfig } from 'next';

// 정적 내보내기: npm run build → out/ 폴더를 S3에 그대로 올림
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // 언어별 루트 레이아웃이 둘이라 404는 전역 페이지로 따로 만듦
  experimental: { globalNotFound: true },
};

export default nextConfig;

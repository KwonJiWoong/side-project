import type { NextConfig } from 'next';

// 정적 내보내기: npm run build → out/ 폴더를 S3에 그대로 올림
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // 미리 보기용(폴더째 다른 곳에 올릴 때): PREVIEW=1 npm run build → 파일 주소가 상대 경로가 됨
  ...(process.env.PREVIEW ? { assetPrefix: './' } : {}),
};

export default nextConfig;

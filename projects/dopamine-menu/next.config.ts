import type { NextConfig } from 'next';

// 정적 내보내기: next build → out/ 폴더에 HTML · CSS · JS가 만들어지고, 그대로 S3에 올린다
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: false,          // /list → out/list.html (지금 주소 list.html 그대로)
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false
};

export default nextConfig;

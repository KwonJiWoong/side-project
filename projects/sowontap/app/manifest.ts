import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

// 홈 화면에 추가했을 때의 이름·아이콘. 아이폰은 홈 화면에 추가해 두어야 남긴 탑이 지워지지 않아요 (PLAN.md 9장)
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '소원탑',
    short_name: '소원탑',
    description: '돌을 하나씩 올려 돌탑을 쌓고 소원을 비는 곳이에요.',
    lang: 'ko',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#13201f',
    theme_color: '#13201f',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}

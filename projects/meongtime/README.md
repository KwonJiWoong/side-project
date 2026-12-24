# 멍타임 / Space Out

모닥불, 비 오는 창문, 눈 내리는 밤을 켜두고 바라보며 쉬는 사이트.
Next.js(App Router) + TypeScript, **정적 내보내기**로 빌드해 AWS S3 + CloudFront에 올립니다.

## 실행
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # out/ 폴더에 정적 파일 생성
npm run typecheck  # 타입 검사
npm run deploy     # AWS 배포 (DEPLOY.md 참고)
```

## 구조
```
app/
├─ (ko)/            한국어: / · /about/ · /privacy/ · /terms/   (html lang="ko")
├─ (en)/en/         영어:   /en/ · /en/about/ · ...             (html lang="en")
├─ global-not-found.tsx   404 페이지
├─ sitemap.ts · robots.ts · llms.txt/route.ts (AI 검색용 요약)
src/
├─ components/
│  ├─ Home.tsx       시작 화면 (설정 · 기록 · 풍경 카드)
│  ├─ Watch.tsx      감상 화면 (타이머 · 소리 · 전체 화면 · 단축키 · 종료 창)
│  ├─ ThemeCard.tsx  풍경 카드 미리보기
│  ├─ SiteHeader / SiteFooter / LangLink / RootShell / Icons
├─ lib/
│  ├─ scenes.ts      풍경 그림 (Canvas)
│  ├─ audio.ts       소리 (Web Audio로 코드에서 생성)
│  ├─ i18n.ts        한국어 / 영어 문구
│  ├─ storage.ts     설정 · 멍때린 시간 기록 (localStorage)
│  ├─ site.ts        도메인 · 운영자 · 이메일 · 시행일
│  ├─ meta.ts        페이지별 검색 · 공유 정보
├─ content/docs.tsx  소개 · 개인정보 처리방침 · 이용약관 본문
styles/              reset.css · common.css(디자인 토큰) · style.css (BEM)
public/              images/ (파비콘 · 공유 이미지) · ads.txt
deploy/              cloudfront-s3.yml (인프라) · deploy.sh (배포)
```

## 바꿀 곳
- **도메인**: `.env.production` 의 `NEXT_PUBLIC_SITE_URL`
- **운영자 · 이메일 · 시행일**: `src/lib/site.ts`
- **문구**: `src/lib/i18n.ts`, 문서 페이지는 `src/content/docs.tsx`
- **소리 크기**: `src/lib/audio.ts` 의 `LEVEL` (볼륨 50 ≈ -24 LUFS 기준), 기본 볼륨은 `src/lib/storage.ts`

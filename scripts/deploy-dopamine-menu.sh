#!/usr/bin/env bash
# 도파민 메뉴판(phonedownplz.com) — Next.js로 빌드해서 S3에 올리고 CloudFront 캐시를 비움
# - next build → projects/dopamine-menu/out/ (정적 HTML · JS · CSS)
# - _next/static(파일 이름에 해시)은 1년, 그림은 하루, 나머지(html · txt · xml · js/ · manifest)는 매번 새로
# - 예전 정적 버전이 남긴 css/ · data/ · js/main.js · js/list.js는 지움
#
# 쓰는 법:
#   BUCKET=버킷-이름 DISTRIBUTION_ID=E123ABC ./scripts/deploy-dopamine-menu.sh
#   (먼저 aws configure 또는 aws sso login 으로 멤버 계정에 로그인. Node.js 20.9 이상 필요)
#   SKIP_BUILD=1 이면 이미 만들어진 out/을 그대로 올림
set -euo pipefail

: "${BUCKET:?BUCKET=S3 버킷 이름을 넣어 주세요}"
: "${DISTRIBUTION_ID:?DISTRIBUTION_ID=CloudFront 배포 ID를 넣어 주세요}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/projects/dopamine-menu"
OUT="$SRC/out"
VERSION="$(date +%Y%m%d%H%M)-$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo local)"
echo "▶ 버전 $VERSION"

if [ "${SKIP_BUILD:-}" != "1" ]; then
  echo "▶ 빌드 (npm ci → next build)"
  (cd "$SRC" && npm ci --no-audit --no-fund && NEXT_TELEMETRY_DISABLED=1 npm run build)
fi
[ -f "$OUT/index.html" ] && [ -f "$OUT/list.html" ] && [ -f "$OUT/404.html" ] || { echo "✗ out/에 필요한 페이지가 없어요. 빌드를 확인해 주세요"; exit 1; }

echo "▶ _next/static 올리기 (1년, 이름에 해시가 있어 바뀌면 새 파일)"
aws s3 sync "$OUT/_next/" "s3://$BUCKET/_next/" --delete \
  --cache-control "public, max-age=31536000, immutable"

echo "▶ 그림 올리기 (하루)"
aws s3 sync "$OUT/images/" "s3://$BUCKET/images/" --delete \
  --cache-control "public, max-age=86400"

echo "▶ 매번 새로 받을 파일 올리기 (html · txt · xml · js/)"
aws s3 sync "$OUT/" "s3://$BUCKET/" \
  --exclude "_next/*" --exclude "images/*" --exclude "manifest.webmanifest" \
  --cache-control "no-cache"
aws s3 cp "$OUT/manifest.webmanifest" "s3://$BUCKET/manifest.webmanifest" \
  --content-type "application/manifest+json" --cache-control "no-cache"

echo "▶ 예전 정적 버전 파일 지우기"
aws s3 rm "s3://$BUCKET/css/" --recursive --quiet || true
aws s3 rm "s3://$BUCKET/data/" --recursive --quiet || true
aws s3 rm "s3://$BUCKET/js/main.js" --quiet || true
aws s3 rm "s3://$BUCKET/js/list.js" --quiet || true

echo "▶ CloudFront 캐시 비우기"
aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/*" --query 'Invalidation.Id' --output text

# IndexNow (빙 · 네이버 등에 바뀐 주소 알리기)
# public/sitemap.xml에서 lastmod가 오늘(한국 날짜)인 주소만 보낸다. 실패해도 배포는 성공으로 둔다
echo "▶ 검색 엔진에 바뀐 주소 알리기 (IndexNow)"
INDEXNOW_KEY="$(ls "$SRC/public" | grep -Eo '^[0-9a-f]{32}\.txt$' | head -1 | sed 's/\.txt$//' || true)"
[ -n "$INDEXNOW_KEY" ] || echo "  키 파일이 없어 건너뜀"
TODAY_KST="$(TZ=Asia/Seoul date +%Y-%m-%d)"
if [ -n "$INDEXNOW_KEY" ]; then
  BODY="$(python3 - "$SRC/public/sitemap.xml" "$TODAY_KST" "$INDEXNOW_KEY" <<'PY'
import json, re, sys
xml, today, key = open(sys.argv[1]).read(), sys.argv[2], sys.argv[3]
urls = [loc for loc, mod in re.findall(r'<loc>(.*?)</loc>\s*<lastmod>(.*?)</lastmod>', xml) if mod.startswith(today)]
print(json.dumps({"host": "phonedownplz.com", "key": key, "keyLocation": f"https://phonedownplz.com/{key}.txt", "urlList": urls}) if urls else "")
PY
)"
  if [ -n "$BODY" ]; then
    curl -s -o /dev/null -w "  IndexNow 응답 %{http_code}\n" -m 20 -X POST "https://api.indexnow.org/indexnow" \
      -H "Content-Type: application/json; charset=utf-8" --data "$BODY" || echo "  IndexNow 보내기 실패 (배포는 끝남)"
  else
    echo "  오늘 바뀐 주소 없음 (sitemap.xml lastmod 기준)"
  fi
fi

echo "✓ 올리기 끝 (버전 $VERSION) → https://phonedownplz.com/"

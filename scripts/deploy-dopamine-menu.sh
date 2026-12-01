#!/usr/bin/env bash
# 도파민 메뉴판(phonedownplz.com)을 S3에 올리고 CloudFront 캐시를 비움
# - HTML의 ?v= 버전을 올릴 때마다 자동으로 새 값으로 바꿈
# - html · data · txt · xml · manifest는 매번 새로, css · js는 1년, 그림은 하루 보관
# - 문서(.md)는 올리지 않음
#
# 쓰는 법:
#   BUCKET=버킷-이름 DISTRIBUTION_ID=E123ABC ./scripts/deploy-dopamine-menu.sh
#   (먼저 aws configure 또는 aws sso login 으로 멤버 계정에 로그인)
set -euo pipefail

: "${BUCKET:?BUCKET=S3 버킷 이름을 넣어 주세요}"
: "${DISTRIBUTION_ID:?DISTRIBUTION_ID=CloudFront 배포 ID를 넣어 주세요}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/projects/dopamine-menu"
OUT="$(mktemp -d)"
trap 'rm -rf "$OUT"' EXIT

# 버전: 날짜시각 + git 커밋 (예: 202612011030-a1b2c3d)
VERSION="$(date +%Y%m%d%H%M)-$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo local)"
echo "▶ 버전 $VERSION"

cp -R "$SRC/." "$OUT/"
find "$OUT" -name '*.md' -delete

# 버전 바꾸기 (html의 ?v=)
for f in "$OUT"/*.html; do
  sed -i.bak -E "s/\?v=[A-Za-z0-9-]+\"/?v=$VERSION\"/g" "$f"
done
find "$OUT" -name '*.bak' -delete
grep -q "?v=$VERSION\"" "$OUT/index.html" || { echo "✗ index.html 버전 바꾸기 실패"; exit 1; }

echo "▶ css · js 올리기 (1년)"
aws s3 sync "$OUT/" "s3://$BUCKET/" --delete \
  --exclude "*" --include "css/*" --include "js/*" \
  --cache-control "public, max-age=31536000, immutable"

echo "▶ 그림 올리기 (하루)"
aws s3 sync "$OUT/" "s3://$BUCKET/" --delete \
  --exclude "*" --include "images/*" \
  --cache-control "public, max-age=86400"

echo "▶ 매번 새로 받을 파일 올리기 (html · data · txt · xml)"
aws s3 sync "$OUT/" "s3://$BUCKET/" \
  --exclude "*" --include "*.html" --include "data/*" --include "*.txt" --include "*.xml" \
  --cache-control "no-cache"
aws s3 cp "$OUT/manifest.webmanifest" "s3://$BUCKET/manifest.webmanifest" \
  --content-type "application/manifest+json" --cache-control "no-cache"

echo "▶ CloudFront 캐시 비우기"
aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/*" --query 'Invalidation.Id' --output text

# IndexNow (빙 · 네이버 등에 바뀐 주소 알리기)
# sitemap.xml에서 lastmod가 오늘(한국 날짜)인 주소만 보낸다. 실패해도 배포는 성공으로 둔다
echo "▶ 검색 엔진에 바뀐 주소 알리기 (IndexNow)"
INDEXNOW_KEY="$(ls "$SRC" | grep -Eo '^[0-9a-f]{32}\.txt$' | head -1 | sed 's/\.txt$//' || true)"
[ -n "$INDEXNOW_KEY" ] || echo "  키 파일이 없어 건너뜀"
TODAY_KST="$(TZ=Asia/Seoul date +%Y-%m-%d)"
if [ -n "$INDEXNOW_KEY" ]; then
  BODY="$(python3 - "$SRC/sitemap.xml" "$TODAY_KST" "$INDEXNOW_KEY" <<'PY'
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

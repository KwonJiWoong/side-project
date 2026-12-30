#!/usr/bin/env bash
# 소원탑 — Next.js로 빌드해서 S3에 올림. CodeBuild `sowontap-deploy`가 이 스크립트를 실행
# - next build → projects/sowontap/out/ (정적 HTML · JS · CSS)
# - _next/static(파일 이름에 해시)은 1년, 나머지(html · txt)는 매번 새로
#
# 쓰는 법:
#   BUCKET=sowontap-site-994893308421 [DISTRIBUTION_ID=E123ABC] ./scripts/deploy-sowontap.sh
#   SKIP_BUILD=1 이면 이미 만들어진 out/을 그대로 올림
set -euo pipefail

: "${BUCKET:?BUCKET=S3 버킷 이름을 넣어 주세요}"
REGION="${REGION:-ap-southeast-2}"   # 조직 SCP로 시드니만 가능

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/projects/sowontap"
OUT="$SRC/out"

if [ "${SKIP_BUILD:-}" != "1" ]; then
  echo "▶ 빌드 (npm ci → next build)"
  (cd "$SRC" && npm ci --no-audit --no-fund && NEXT_TELEMETRY_DISABLED=1 npm run build)
fi
[ -f "$OUT/index.html" ] && [ -f "$OUT/404.html" ] || { echo "✗ out/에 필요한 페이지가 없어요. 빌드를 확인해 주세요"; exit 1; }

echo "▶ _next/static 올리기 (1년)"
aws s3 sync "$OUT/_next/" "s3://$BUCKET/_next/" --region "$REGION" --delete \
  --cache-control "public, max-age=31536000, immutable"

echo "▶ 매번 새로 받을 파일 올리기 (html · txt)"
aws s3 sync "$OUT/" "s3://$BUCKET/" --region "$REGION" --delete \
  --exclude "_next/*" --cache-control "no-cache"

if [ -n "${DISTRIBUTION_ID:-}" ]; then
  echo "▶ CloudFront 캐시 비우기"
  aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/*" --query 'Invalidation.Id' --output text
fi

echo "✓ 올리기 끝 → s3://$BUCKET"

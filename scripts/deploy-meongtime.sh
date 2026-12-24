#!/usr/bin/env bash
# 멍타임(Space Out) — Next.js로 빌드해서 S3에 올림. CodeBuild `meongtime-deploy`가 이 스크립트를 실행
# - next build → projects/meongtime/out/ (정적 HTML · JS · CSS)
# - _next/static(파일 이름에 해시)은 1년, 그림은 하루, 나머지(html · txt · xml)는 매번 새로
# - HTML이 매번 새로 받아지므로 캐시 비우기는 DISTRIBUTION_ID가 있을 때만
#
# 쓰는 법:
#   BUCKET=meongtime-site-135336844440 [DISTRIBUTION_ID=E123ABC] ./scripts/deploy-meongtime.sh
#   (본인 컴퓨터에서는 먼저 aws configure 또는 aws sso login. Node.js 20.9 이상 필요)
#   SKIP_BUILD=1 이면 이미 만들어진 out/을 그대로 올림
set -euo pipefail

: "${BUCKET:?BUCKET=S3 버킷 이름을 넣어 주세요}"
REGION="${REGION:-ap-southeast-2}"   # 조직 SCP로 시드니만 가능

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/projects/meongtime"
OUT="$SRC/out"

if [ "${SKIP_BUILD:-}" != "1" ]; then
  echo "▶ 빌드 (npm ci → next build)"
  (cd "$SRC" && npm ci --no-audit --no-fund && NEXT_TELEMETRY_DISABLED=1 npm run build)
fi
[ -f "$OUT/index.html" ] && [ -f "$OUT/en/index.html" ] && [ -f "$OUT/404.html" ] || { echo "✗ out/에 필요한 페이지가 없어요. 빌드를 확인해 주세요"; exit 1; }

echo "▶ _next/static 올리기 (1년)"
aws s3 sync "$OUT/_next/" "s3://$BUCKET/_next/" --region "$REGION" --delete \
  --cache-control "public, max-age=31536000, immutable"

echo "▶ 그림 올리기 (하루)"
aws s3 sync "$OUT/images/" "s3://$BUCKET/images/" --region "$REGION" --delete \
  --cache-control "public, max-age=86400"

echo "▶ 매번 새로 받을 파일 올리기 (html · txt · xml)"
aws s3 sync "$OUT/" "s3://$BUCKET/" --region "$REGION" --delete \
  --exclude "_next/*" --exclude "images/*" --exclude "_deploy/*" \
  --cache-control "no-cache"

# llms.txt는 한글이라 글자 깨짐 방지용 charset을 붙여 다시 올림
aws s3 cp "$OUT/llms.txt" "s3://$BUCKET/llms.txt" --region "$REGION" \
  --content-type "text/plain; charset=utf-8" --cache-control "no-cache"

if [ -n "${DISTRIBUTION_ID:-}" ]; then
  echo "▶ CloudFront 캐시 비우기"
  aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/*" --query 'Invalidation.Id' --output text
fi

echo "✓ 올리기 끝 → s3://$BUCKET"

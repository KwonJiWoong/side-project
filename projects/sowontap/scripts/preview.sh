#!/usr/bin/env bash
# 미리 보기용 묶음 만들기: 폴더째 다른 곳(예: Claude 아티팩트)에 올려도 열리게 상대 경로로 빌드한다.
# 아티팩트는 _로 시작하는 폴더·파일 이름을 받지 않아서 _next → nx 로 바꾼다.
# 쓰는 법: bash scripts/preview.sh  →  preview/ 폴더가 생김 (index.html + nx/)
set -euo pipefail
cd "$(dirname "$0")/.."
PREVIEW=1 npm run build
rm -rf preview && mkdir preview
cp out/index.html preview/ && cp -r out/_next preview/nx
for f in preview/nx/static/*/_*.js; do mv "$f" "$(dirname "$f")/$(basename "$f" | sed 's/^_//')"; done
grep -rlE '_next/|_(build|ssg|clientMiddleware)Manifest' preview | xargs sed -i -E 's#_next/#nx/#g; s#_(build|ssg|clientMiddleware)Manifest\.js#\1Manifest.js#g'
echo "preview/ 준비됨: $(find preview -type f | wc -l)개 파일"

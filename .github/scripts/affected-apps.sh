#!/usr/bin/env bash
# base 커밋 대비 바뀐(영향받는) 앱 목록을 JSON 배열로 출력한다.
# @repo/ui 같은 패키지가 바뀌면 그것을 쓰는 앱도 함께 포함된다(turbo 의존 그래프).
#
# 사용: affected-apps.sh <base-sha> <앱 이름...>
# 예:   affected-apps.sh "$BASE_SHA" web admin qr advertise  →  ["web","qr"]
# base가 비었거나 0000…이면(새 브랜치 등) 주어진 앱 전부를 출력한다.
set -euo pipefail

base="$1"
shift
candidates=("$@")

if [ -z "$base" ] || [[ "$base" =~ ^0+$ ]] || ! git cat-file -e "${base}^{commit}" 2>/dev/null; then
  printf '%s\n' "${candidates[@]}" | jq -R . | jq -cs .
  exit 0
fi

affected="$(TURBO_SCM_BASE="$base" TURBO_SCM_HEAD="HEAD" pnpm exec turbo ls --affected --output=json \
  | jq -r '.packages.items[].name')"

printf '%s\n' "${candidates[@]}" \
  | while read -r app; do
      if printf '%s\n' "$affected" | grep -qx "$app"; then
        echo "$app"
      fi
    done \
  | jq -R . | jq -cs .

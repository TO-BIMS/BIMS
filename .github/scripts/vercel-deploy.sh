#!/usr/bin/env bash
# Vercel CLI 배포: vercel pull → vercel build → vercel deploy --prebuilt
#
# 사용: vercel-deploy.sh <app> <preview|production> [vercel deploy에 넘길 추가 인자...]
# 필요 환경 변수: VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID
#
# 앱 환경 변수는 GitHub Environment Secret으로 이 스크립트의 환경에 들어온다.
# apps/<app>/.env.example에 이름이 있는 것만 그 앱의 빌드·런타임에 넘긴다(나머지는 unset).
#   - 빌드: 환경 변수로 (NEXT_PUBLIC_*는 빌드 때 코드에 들어감)
#   - 런타임: vercel deploy --prebuilt --env NAME=VALUE (Vercel 프로젝트 환경 변수에는 등록하지 않음)
# 배포 URL은 $GITHUB_OUTPUT의 url로 내보낸다.
set -euo pipefail

app="$1"
target="$2"
shift 2

env_file="apps/${app}/.env.example"
if [ ! -f "$env_file" ]; then
  echo "::error::${env_file}이 없습니다."
  exit 1
fi

# 이 앱이 쓰는 환경 변수 이름 (.env.example 기준)
mapfile -t allowed < <(grep -oE '^[A-Z][A-Z0-9_]*' "$env_file" | sort -u)

# 워크플로가 넘겨줄 수 있는 전체 이름 중 이 앱이 쓰지 않는 것은 지운다
for name in ${BIMS_ALL_ENV_NAMES:-}; do
  if ! printf '%s\n' "${allowed[@]}" | grep -qx "$name"; then
    unset "$name"
  fi
done

vercel_env="preview"
prod_flag=()
if [ "$target" = "production" ]; then
  vercel_env="production"
  prod_flag=(--prod)
fi

vercel pull --yes --environment="$vercel_env" --token="$VERCEL_TOKEN"
vercel build "${prod_flag[@]}" --token="$VERCEL_TOKEN"

runtime_env=()
for name in "${allowed[@]}"; do
  value="${!name:-}"
  if [ -n "$value" ]; then
    runtime_env+=(--env "${name}=${value}")
  fi
done

url="$(vercel deploy --prebuilt "${prod_flag[@]}" "${runtime_env[@]}" "$@" --token="$VERCEL_TOKEN")"
echo "url=${url}" >> "$GITHUB_OUTPUT"
echo "배포 완료: ${url}"

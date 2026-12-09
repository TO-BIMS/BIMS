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
#
# 배포 이름: DEPLOY_BRANCH(워크플로가 github.head_ref / github.ref_name으로 넘김)를 써서
# Vercel 배포 목록에 "<preview|production> from (<브랜치>)"와 브랜치 이름이 보이게 한다.
# 브랜치 이름을 하드코딩하지 않으므로 브랜치 이름이 바뀌면 배포 이름도 따라 바뀐다.
set -euo pipefail

app="$1"
target="$2"
shift 2

branch="${DEPLOY_BRANCH:?DEPLOY_BRANCH가 없습니다.}"

# .env.example이 없는 앱(storybook 등)은 환경 변수를 넘기지 않는다
env_file="apps/${app}/.env.example"
allowed=()
if [ -f "$env_file" ]; then
  # 이 앱이 쓰는 환경 변수 이름 (.env.example 기준)
  mapfile -t allowed < <(grep -oE '^[A-Z][A-Z0-9_]*' "$env_file" | sort -u || true)
fi

# 워크플로가 넘겨줄 수 있는 전체 이름 중 이 앱이 쓰지 않는 것은 지운다
for name in ${BIMS_ALL_ENV_NAMES:-}; do
  if [ ${#allowed[@]} -eq 0 ] || ! printf '%s\n' "${allowed[@]}" | grep -qx "$name"; then
    unset "$name"
  fi
done

vercel_env="preview"
prod_flag=()
if [ "$target" = "production" ]; then
  vercel_env="production"
  prod_flag=(--prod)
fi

# --git-branch(브랜치별 환경 변수 덮어쓰기)는 Vercel이 preview에서만 받는다. production에 넘기면
# "`target` must be "preview" when specifying a `gitBranch`" 오류가 난다.
branch_flag=()
if [ "$vercel_env" = "preview" ]; then
  branch_flag=(--git-branch="$branch")
fi
vercel pull --yes --environment="$vercel_env" "${branch_flag[@]}" --token="$VERCEL_TOKEN"
vercel build "${prod_flag[@]}" --token="$VERCEL_TOKEN"

runtime_env=()
for name in "${allowed[@]}"; do
  value="${!name:-}"
  if [ -n "$value" ]; then
    runtime_env+=(--env "${name}=${value}")
  fi
done

# Vercel CLI는 로컬 git의 브랜치·커밋 메시지를 배포 정보로 보낸다.
# Actions의 checkout은 detached HEAD(PR은 "Merge <sha> into <sha>" 커밋)라 그대로 두면
# 브랜치 대신 무작위 값이 찍힌다. 실제 브랜치 이름으로 브랜치를 만들고, push하지 않는
# 빈 커밋으로 배포 이름을 남긴다(원래 커밋 SHA는 --meta sourceSha로 보존).
label="${vercel_env} from (${branch})"
source_sha="$(git rev-parse HEAD)"
source_subject="$(git log -1 --pretty=%s)"
git checkout -q -B "$branch"
git -c user.name="github-actions[bot]" \
  -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
  commit -q --allow-empty --no-verify -m "$label" -m "${source_sha:0:7} ${source_subject}"

url="$(vercel deploy --prebuilt "${prod_flag[@]}" "${runtime_env[@]}" \
  --meta githubCommitRef="$branch" \
  --meta sourceBranch="$branch" \
  --meta sourceSha="$source_sha" \
  "$@" --token="$VERCEL_TOKEN")"
echo "url=${url}" >> "$GITHUB_OUTPUT"
echo "배포 완료: ${url}"

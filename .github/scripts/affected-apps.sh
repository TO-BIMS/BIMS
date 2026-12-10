#!/usr/bin/env bash
# base 커밋 대비 "배포 결과가 달라지는" 앱 목록을 JSON 배열로 출력한다.
# Preview·Staging·Production 배포 워크플로가 함께 쓴다.
#
# 사용: affected-apps.sh <base-sha> <앱 이름...>
# 예:   affected-apps.sh "$BASE_SHA" web admin qr about  →  ["web","qr"]
#
# 판단 순서
# 1. base가 비었거나 0000…이거나 없는 커밋이면(새 브랜치 등) 주어진 앱 전부
# 2. 바뀐 파일 중 배포 결과에 영향이 없는 파일은 뺀다(문서, 지침, CI 설정, 테스트, 스토리, lint 설정 등)
# 3. 남은 파일이 없으면 [] (배포 없음)
# 4. 루트 공통 파일(package.json, lockfile, turbo.json 등)이나 알 수 없는 루트 파일이 바뀌면 앱 전부
# 5. apps/<앱>/ → 그 앱, packages/<패키지>/ → 그 패키지를 의존하는 앱(pnpm 의존 그래프)
# storybook은 따로 판단한다: apps/storybook/, packages/ui/(스토리 포함), packages/tailwind-config/가 바뀌면 포함
set -euo pipefail

base="$1"
shift
candidates=("$@")

print_all() {
  printf '%s\n' "${candidates[@]}" | jq -R . | jq -cs .
}

if [ -z "$base" ] || [[ "$base" =~ ^0+$ ]] || ! git cat-file -e "${base}^{commit}" 2>/dev/null; then
  print_all
  exit 0
fi

# 배포 결과에 영향이 없는 파일
ignore_re='^(docs/|\.claude/|\.github/|\.vscode/|\.husky/|apps/storybook/|packages/eslint-config/)'
ignore_re+='|(^|/)[^/]*\.md$'
ignore_re+='|\.(test|spec|stories)\.[cm]?[jt]sx?$'
ignore_re+='|(^|/)e2e/'
ignore_re+='|(^|/)(eslint|vitest|playwright)\.config\.[cm]?[jt]s$'
ignore_re+='|^\.(prettierrc|prettierignore|gitignore|gitattributes|editorconfig)$'

storybook_re='^(apps/storybook/|packages/ui/|packages/tailwind-config/)'

declare -A hit_apps=()
declare -A hit_packages=()

relevant=()
while IFS= read -r file; do
  [ -z "$file" ] && continue
  if [[ "$file" =~ $storybook_re ]] && [[ ! "$file" =~ \.(test|spec)\.[cm]?[jt]sx?$ ]]; then
    hit_apps[storybook]=1
  fi
  if [[ ! "$file" =~ $ignore_re ]]; then
    relevant+=("$file")
  fi
done < <(git diff --name-only "$base" HEAD)

for file in "${relevant[@]+"${relevant[@]}"}"; do
  case "$file" in
    apps/*)
      rest="${file#apps/}"
      hit_apps["${rest%%/*}"]=1
      ;;
    packages/*)
      rest="${file#packages/}"
      hit_packages["${rest%%/*}"]=1
      ;;
    *)
      # package.json, pnpm-lock.yaml, pnpm-workspace.yaml, turbo.json, .nvmrc 등 루트 파일
      print_all
      exit 0
      ;;
  esac
done

# 바뀐 패키지를 의존하는 앱 (패키지 자신 포함, devDependencies 포함)
for pkg in "${!hit_packages[@]}"; do
  while IFS= read -r name; do
    [ -n "$name" ] && hit_apps["$name"]=1
  done < <(pnpm --filter "...{./packages/${pkg}}" list --depth -1 --json | jq -r '.[].name')
done

for app in "${candidates[@]}"; do
  if [ -n "${hit_apps[$app]:-}" ]; then
    echo "$app"
  fi
done | jq -R . | jq -cs .

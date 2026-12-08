#!/usr/bin/env bash
# 배포 결과를 Discord 배포 채널로 보낸다. (팀 전체 대상, 멘션 없음)
#
# 사용: discord-deploy.sh "<제목>"
# 환경 변수:
#   DISCORD_WEBHOOK_DEPLOY  웹훅 주소 (없으면 경고만 남기고 끝)
#   LINES                   한 줄에 "이름|상태|주소" (상태: success, failure, skipped, none)
#   RUN_URL                 Actions 실행 주소
set -euo pipefail

title="$1"

if [ -z "${DISCORD_WEBHOOK_DEPLOY:-}" ]; then
  echo "::warning title=배포 알림 건너뜀::Secret DISCORD_WEBHOOK_DEPLOY가 없습니다."
  exit 0
fi

body=""
send=false
while IFS='|' read -r name status url; do
  name="$(echo "$name" | xargs)"
  [ -n "$name" ] || continue
  case "$status" in
    success)
      body+="✅ **${name}** 배포 성공${url:+ · ${url}}"$'\n'
      send=true
      ;;
    failure)
      body+="❌ **${name}** 배포 실패"$'\n'
      send=true
      ;;
    skipped)
      body+="⏭️ ${name} 건너뜀 (설정 없음)"$'\n'
      ;;
  esac
done <<< "${LINES:-}"

if [ "$send" != "true" ]; then
  echo "보낼 배포 결과가 없습니다."
  exit 0
fi

body+="[실행 로그](${RUN_URL})"

jq -n --arg title "$title" --arg body "$body" \
  '{username: "BIMS 배포", allowed_mentions: {parse: []}, embeds: [{title: $title, description: $body}]}' \
  | curl -fsS -X POST -H 'Content-Type: application/json' --data @- "$DISCORD_WEBHOOK_DEPLOY"

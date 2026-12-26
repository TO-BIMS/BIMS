---
paths:
  - "**/*.tsx"
  - "**/*.css"
  - "packages/tailwind-config/**"
---

# Tailwind px 규칙

컴포넌트를 만들거나 고치기 전에 `docs/conventions/code-style.md`의 Tailwind 절을 따른다.

- 숫자 클래스는 px다: `h-100` = 100px, `p-16` = 16px, `text-14` = 14px. Tailwind 기본 rem(×4px)으로 계산하지 않는다.
- 범위: 크기(w/h/size/min/max) 0~1920, 여백·spacing 계열 0~300, text 0~300, border 0~50. 범위 안이면 임의 값 금지.
- `text-N`은 font-size만. 줄 높이는 `leading-[Npx]`.
- 브레이크포인트: sm 480, md 800, lg 1920만. 단, `apps/admin`에서는 쓰지 않는다. admin은 모바일을 지원하지 않고 최소 너비 1200px 고정이라 PC 값만 쓴다(모바일은 2차, 2026-12-21 PM 결정).
- 설정은 `@repo/tailwind-config`. 앱 globals.css는 `@import '@repo/tailwind-config';` 한 줄로 시작하고, 앱에서 `@config`를 직접 쓰지 않는다.

// 비로그인 공개 POST 보호 (docs/specs/00-conventions.md "공개 POST 보호"). 신청·신청용 업로드 발급·문의가 모두 web이라 여기에 둔다.

/** IP당 10분 5회. 초과 시 429 RATE_LIMITED */
export const PUBLIC_FORM_RATE_LIMIT = { windowMs: 600_000, max: 5 } as const;

// SPEC: 00 공개 POST 횟수 제한은 엔드포인트별로 센다(2026-12-12 PM 확인).
// 포트폴리오 업로드 발급 + 신청 제출이 한 번의 신청에서 같은 칸을 나눠 쓰지 않게 한다.
/** 횟수 제한을 따로 세는 공개 폼 (요청 제한 기록 key의 앞부분) */
export const PUBLIC_FORMS = ['APPLICATION', 'APPLICATION_UPLOAD', 'INQUIRY'] as const;
export type PublicForm = (typeof PUBLIC_FORMS)[number];

/** 봇 방지 숨김 필드 이름 (요청 스키마에는 `website?: string`) */
export const HONEYPOT_FIELD = 'website';

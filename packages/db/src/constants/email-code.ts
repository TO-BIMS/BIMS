// SPEC: 13 PM 결정(2026-12-28) 이메일 인증번호
export const EMAIL_CODE_PURPOSES = ['APPLICATION', 'INQUIRY', 'SIGN_UP', 'LINK'] as const;
export type EmailCodePurpose = (typeof EMAIL_CODE_PURPOSES)[number];
export const EMAIL_CODE_TTL_MS = 10 * 60 * 1000;
export const EMAIL_CODE_MAX_ATTEMPTS = 5;
export const EMAIL_CODE_FORMAT_MESSAGE = '인증번호 6자리를 입력해 주세요.';

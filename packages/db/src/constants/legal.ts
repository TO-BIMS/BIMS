import type { ConsentKind } from './enums';

/**
 * 동의 종류별 현재 약관 버전 (16번 명세).
 * [제안] 값은 아직 정해지지 않아 '1.0'으로 시작한다. 약관을 고치면 해당 kind의 버전을 올린다.
 */
export const LEGAL_VERSIONS: Record<ConsentKind, string> = {
  TERMS: '1.0',
  PRIVACY: '1.0',
  AGE_14: '1.0',
  APPLICATION: '1.0',
  LINK: '1.0',
  INQUIRY: '1.0',
};

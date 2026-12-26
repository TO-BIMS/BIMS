import { getConsentDocument } from './legal-documents';

// 회원가입 필수 동의 (16번). 문구는 docs/planning/legal-texts.md 원문 그대로다
export const SIGN_UP_CONSENTS = [
  {
    name: 'agreeTerms',
    label: '이용약관에 동의합니다',
    summary: getConsentDocument('TERMS').summary,
    href: '/terms',
  },
  {
    name: 'agreePrivacy',
    label: '개인정보 수집·이용에 동의합니다',
    summary: getConsentDocument('PRIVACY').summary,
    href: '/legal/signup-privacy',
  },
  {
    name: 'agreeAge14',
    label: '만 14세 이상입니다.',
    summary: getConsentDocument('AGE_14').summary,
    href: null,
  },
] as const;

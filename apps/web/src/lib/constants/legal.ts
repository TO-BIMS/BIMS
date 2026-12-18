// 회원가입 필수 동의 (16번). 문구·세 줄 요약은 docs/planning/legal-texts.md 원문 그대로다.
// SPEC: 16 2026-12-18 PM 결정: WEB-16(#209)에서 src/content/legal/로 옮기기 전까지 여기 둔다
export const SIGN_UP_CONSENTS = [
  {
    name: 'agreeTerms',
    label: '이용약관에 동의합니다',
    summary: [
      'T/O Camp는 팀 프로젝트로 만든 가상 부트캠프이며, 실제 교육·채용과 관계가 없습니다.',
      '커뮤니티에 욕설, 개인정보, 광고 등을 올리면 글이 숨겨지거나 글쓰기가 제한될 수 있습니다.',
      '모든 데이터는 24시간마다 예시 데이터로 초기화되므로, 실제 정보는 입력하지 마세요.',
    ],
    href: '/terms',
  },
  {
    name: 'agreePrivacy',
    label: '개인정보 수집·이용에 동의합니다',
    summary: [
      '이메일, 비밀번호, 닉네임을 로그인과 커뮤니티 이용에 씁니다.',
      '탈퇴하거나 24시간 주기 초기화 때 삭제합니다.',
      '동의하지 않으면 가입할 수 없습니다.',
    ],
    href: '/legal/signup-privacy',
  },
  {
    name: 'agreeAge14',
    label: '만 14세 이상입니다.',
    summary: ['만 14세 미만은 가입할 수 없습니다.'],
    href: null,
  },
] as const;

import type { LegalDocument } from '@/types/legal';

export const signupPrivacy: LegalDocument = {
  title: '회원가입 개인정보 수집·이용 동의',
  version: '1.0',
  effectiveDate: '2026-12-15',
  summary: [
    '이메일, 비밀번호, 닉네임을 로그인과 커뮤니티 이용에 씁니다.',
    '탈퇴하거나 24시간 주기 초기화 때 삭제합니다.',
    '동의하지 않으면 가입할 수 없습니다.',
  ],
  sections: [
    {
      table: {
        head: ['항목', '내용'],
        rows: [
          ['수집 항목', '이메일, 비밀번호(암호화 저장), 닉네임'],
          ['이용 목적', '로그인, 커뮤니티 글·댓글 작성자 표시'],
          ['보관 기간', '회원 탈퇴 또는 24시간 주기 초기화 시 삭제'],
          [
            '거부할 권리와 불이익',
            '동의하지 않을 수 있으며, 이 경우 가입할 수 없습니다(읽기·수강신청·문의는 가입 없이 가능)',
          ],
          ['문의처', 'john_lee0607@naver.com'],
        ],
      },
    },
  ],
};

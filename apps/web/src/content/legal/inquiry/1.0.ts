import type { LegalDocument } from '@/types/legal';

export const inquiry: LegalDocument = {
  title: '문의 개인정보 수집·이용 동의',
  version: '1.0',
  effectiveDate: '2026-12-15',
  summary: [
    '이름, 이메일, 문의 내용을 답변 메일에 씁니다.',
    '24시간 주기 초기화 때 삭제합니다.',
    '동의하지 않으면 문의할 수 없습니다.',
  ],
  sections: [
    {
      table: {
        head: ['항목', '내용'],
        rows: [
          ['수집 항목', '이름, 이메일, 문의 유형, 문의 내용, (선택) 관련 과정'],
          ['이용 목적', '문의 확인과 답변 메일 발송'],
          ['보관 기간', '24시간 주기 초기화 시 삭제'],
          [
            '거부할 권리와 불이익',
            '동의하지 않을 수 있으며, 이 경우 이 폼으로 문의할 수 없습니다(공개 질문은 커뮤니티에 남길 수 있음)',
          ],
          ['문의처', 'john_lee0607@naver.com'],
        ],
      },
    },
  ],
};

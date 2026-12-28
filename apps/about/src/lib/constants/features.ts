// 전체 기능 목록 (docs/planning/about-texts.md 4절). 홈과 튜토리얼의 개수는 여기서 센다
export const ADMIN_FEATURES = [
  { category: '운영 현황', items: ['대시보드', '일정 캘린더'] },
  {
    category: '과정 · 기수',
    items: [
      '과정 관리',
      '기수와 모집 설정',
      '기수 모니터링',
      '수업 과제 제출 기록',
      '팀 프로젝트 기록',
    ],
  },
  {
    category: '신청 · 선발',
    items: ['신청 조회와 검토', '승인 · 불합격 처리', '합격 취소', '초대 메일 재발송'],
  },
  {
    category: '수강생',
    items: ['수강생 정보 관리', '상태 변경과 하차 · 복귀', '관리자 메모', '수강생별 출결 기록'],
  },
  {
    category: '출결 · 보고서',
    items: [
      '출결 현황 자동 반영',
      '출결 수정',
      '미확인 출결 처리',
      '보고서 4종 미리보기와 PDF · Excel 출력',
    ],
  },
  {
    category: '콘텐츠 · 소통',
    items: [
      '배너 관리',
      '뉴스 · 인터뷰 관리',
      '게시글 · 댓글 관리',
      '신고 처리와 회원 차단',
      '문의 답변 메일',
    ],
  },
  {
    category: '권한 · 기록',
    items: ['관리자 계정 관리', '역할별 권한 설정', '감사 로그', '위험 신호 기준 설정'],
  },
];

export const HOMEPAGE_FEATURES = [
  '과정 상세 페이지',
  '수강신청',
  '수강 확정',
  '수강생 인터뷰 · 뉴스',
  '커뮤니티 글 · 댓글',
  '기수 뱃지',
  '게시글 · 댓글 신고',
  '문의',
  '회원가입 · 로그인',
  '마이페이지',
];

export const QR_FEATURES = ['QR 스캔 입실 · 퇴실', '오늘 내 출결 확인'];

const adminCount = ADMIN_FEATURES.flatMap((feature) => feature.items).length;

export const FEATURE_COUNTS = {
  admin: adminCount,
  homepage: HOMEPAGE_FEATURES.length,
  qr: QR_FEATURES.length,
  total: adminCount + HOMEPAGE_FEATURES.length + QR_FEATURES.length,
};

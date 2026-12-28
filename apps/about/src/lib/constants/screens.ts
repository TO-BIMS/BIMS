// 앱 화면 캡처 (public/assets/screens/<이름>.webp). 크기는 화면 px이고 파일은 2배(web-invite-mobile은 3배)다
export const SCREENS = {
  'web-home': { width: 1440, height: 1230, alt: 'T/O Camp 메인의 배너와 모집 중인 부트캠프 목록' },
  'web-home-bottom': { width: 1440, height: 760, alt: 'T/O Camp 메인의 수강생 후기와 NEWS' },
  'web-home-mobile': { width: 390, height: 1260, alt: '휴대폰으로 본 T/O Camp 메인' },
  'web-news-mobile': { width: 390, height: 250, alt: '휴대폰으로 본 T/O Camp 메인의 NEWS' },
  'web-cohort': { width: 1200, height: 900, alt: 'T/O Camp 홈페이지의 FE 17기 상세 페이지' },
  'web-cohort-mobile': { width: 660, height: 640, alt: 'T/O Camp 홈페이지의 FE 17기 상세 페이지' },
  'web-apply': { width: 1200, height: 1554, alt: 'FE 17기 수강신청 폼' },
  'web-apply-narrow': { width: 700, height: 520, alt: 'FE 17기 수강신청 폼' },
  'web-apply-mobile': { width: 390, height: 1556, alt: '휴대폰으로 본 수강신청 폼' },
  'web-invite': { width: 1200, height: 900, alt: '지원자가 수강을 확정하는 화면' },
  'web-invite-mobile': { width: 390, height: 340, alt: '지원자가 수강을 확정하는 화면' },
  'web-post': { width: 1200, height: 560, alt: '닉네임 옆에 FE 16 뱃지가 붙은 커뮤니티 댓글' },
  'qr-pc': { width: 1200, height: 860, alt: 'PC로 본 QR 출결 페이지와 기수 QR' },
  'qr-mobile': { width: 390, height: 1060, alt: '휴대폰으로 본 QR 출결 페이지' },
  'admin-dashboard': { width: 1440, height: 930, alt: '관리자 대시보드의 출결 요약과 처리 대기' },
  'admin-dashboard-wide': { width: 1492, height: 1130, alt: '관리자 대시보드' },
  'admin-dashboard-bottom': {
    width: 1440,
    height: 364,
    alt: '관리자 대시보드의 주요 일정과 수강생 현황',
  },
  'admin-cohort': { width: 1200, height: 900, alt: '관리자 시스템의 FE 17기 상세 화면' },
  'admin-application': { width: 1200, height: 984, alt: '관리자 시스템의 신청 상세 화면' },
  'admin-students': { width: 1200, height: 900, alt: '관리자 시스템의 수강생 목록' },
  'admin-attendance': { width: 1440, height: 1062, alt: '관리자 시스템의 출결 현황' },
  'admin-news': { width: 1200, height: 1342, alt: '관리자 시스템의 뉴스 편집 화면' },
};

export type ScreenName = keyof typeof SCREENS;

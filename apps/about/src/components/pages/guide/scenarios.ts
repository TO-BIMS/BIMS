import type { ScenarioStep } from './scenario-steps';

// 시나리오 3개의 단계
export const ENROLL_STEPS: ScenarioStep[] = [
  {
    title: '수강신청',
    text: '홈페이지에서 신청 폼을 작성하고 제출합니다.',
    shot: { screen: 'web-apply', crop: [20, 330, 720, 403] },
    mobileShot: { screen: 'web-apply-mobile', crop: [16, 284, 358, 214] },
  },
  {
    title: '승인',
    text: '관리자가 신청 상세에서 승인합니다. 합격 메일이 발송되고 상태는 확정 대기가 됩니다.',
    shot: { screen: 'admin-application', crop: [262, 90, 920, 515] },
    mobileShot: { screen: 'admin-application', crop: [735, 102, 447, 267] },
  },
  {
    title: '수강 확정',
    text: "지원자가 메일의 초대 링크에서 로그인하고 '수강 확정하기'를 누릅니다.",
    shot: { screen: 'web-invite', crop: [270, 100, 660, 435] },
    mobileShot: { screen: 'web-invite-mobile', crop: [10, 100, 370, 238] },
  },
  {
    title: '수강생 등록',
    text: '수강생 목록에 새 수강생이 나타납니다.',
    shot: { screen: 'admin-students', crop: [262, 90, 920, 607] },
    mobileShot: { screen: 'admin-students', crop: [262, 184, 480, 286] },
  },
  {
    title: '커뮤니티 뱃지',
    text: '커뮤니티에 글이나 댓글을 쓰면 닉네임 옆에 과정과 기수의 뱃지가 붙습니다.',
    shot: { screen: 'web-post', crop: [110, 55, 700, 462] },
    mobileShot: { screen: 'web-post', crop: [120, 64, 480, 286] },
  },
];

export const ATTENDANCE_STEPS: ScenarioStep[] = [
  {
    title: 'QR 열기',
    text: 'PC에서 QR 출결 페이지를 열어 기수 QR을 띄웁니다.',
    shot: { screen: 'qr-pc', crop: [0, 60, 1200, 792] },
    mobileShot: { screen: 'qr-pc', crop: [620, 60, 560, 334] },
  },
  {
    title: '스캔',
    text: "휴대폰으로 같은 페이지에 접속해 'QR 스캔하기'로 스캔합니다.",
    shot: { screen: 'qr-mobile', crop: [0, 362, 390, 257] },
    mobileShot: { screen: 'qr-mobile', crop: [16, 378, 358, 214] },
  },
  {
    title: '자동 반영',
    text: '관리자의 출결 현황에 방금 들어온 기록이 강조되어 나타납니다.',
    shot: { screen: 'admin-attendance', crop: [262, 380, 760, 501] },
    mobileShot: { screen: 'admin-attendance', crop: [270, 474, 470, 260] },
  },
];

export const NEWS_STEPS: ScenarioStep[] = [
  {
    title: '뉴스 작성',
    text: '관리자가 제목, 썸네일, 본문을 작성합니다.',
    shot: { screen: 'admin-news', crop: [262, 90, 920, 607] },
    mobileShot: { screen: 'admin-news', crop: [258, 96, 480, 286] },
  },
  {
    title: '등록',
    text: "'등록'을 누르면 바로 게시됩니다.",
    shot: { screen: 'admin-news', crop: [925, 1172, 255, 167] },
    mobileShot: { screen: 'admin-news', crop: [900, 1172, 280, 167] },
  },
  {
    title: '홈페이지 반영',
    text: '홈페이지 메인의 NEWS에 새 글이 나타납니다.',
    shot: { screen: 'web-home-bottom', crop: [130, 464, 450, 296] },
    mobileShot: { screen: 'web-news-mobile', crop: [10, 10, 370, 230] },
  },
];

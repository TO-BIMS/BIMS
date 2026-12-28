import type { Tour } from './screen-tour';

// 화면 둘러보기 7개의 캡처와 번호 설명
export const TOUR_WEB_HOME: Tour = {
  shots: [
    { screen: 'web-home', crop: [0, 0, 1440, 1190] },
    { screen: 'web-home-bottom', crop: [0, 0, 1440, 700] },
  ],
  points: [
    {
      title: '배너',
      text: '최대 8장을 4초마다 자동으로 넘깁니다. 관리자가 문구와 이미지를 바꿉니다.',
      left: 5.8,
      top: 16.4,
      mobileShot: { screen: 'web-home-mobile', crop: [0, 61, 390, 270] },
    },
    {
      title: '부트캠프 목록',
      text: '과정마다 모집 상태, 모집 기간, 교육 기간을 보여 줍니다.',
      left: 5.8,
      top: 58.6,
      mobileShot: { screen: 'web-home-mobile', crop: [0, 604, 390, 233] },
    },
    {
      title: '지원하기',
      text: '모집 중인 기수의 신청 폼으로 바로 이동합니다.',
      left: 7.9,
      top: 93.9,
      mobileShot: { screen: 'web-home-mobile', crop: [16, 1040, 358, 176] },
    },
    {
      title: '수강생 인터뷰 · NEWS',
      text: '관리자가 게시한 최신 글이 나타납니다.',
      shotIndex: 1,
      left: 5.8,
      top: 7.8,
      mobileShot: { screen: 'web-news-mobile', crop: [10, 0, 370, 200] },
    },
  ],
};

export const TOUR_APPLY: Tour = {
  shots: [{ screen: 'web-apply', crop: [0, 90, 1200, 1434] }],
  points: [
    {
      title: '지원 과정 · 기수',
      text: '지원하는 기수의 일정과 정원을 확인합니다.',
      left: 2.6,
      top: 18.9,
      mobileShot: { screen: 'web-apply-mobile', crop: [16, 284, 358, 214] },
    },
    {
      title: '이메일 인증번호',
      text: '합격 안내를 받을 주소라 메일로 받은 번호로 확인합니다.',
      left: 2.6,
      top: 43.5,
      mobileShot: { screen: 'web-apply-mobile', crop: [16, 504, 358, 214] },
    },
    {
      title: '포트폴리오 · 자소서',
      text: '기수 설정에 따라 받지 않거나, 선택 또는 필수로 받습니다.',
      left: 2.6,
      top: 51,
      mobileShot: { screen: 'web-apply-mobile', crop: [16, 716, 358, 214] },
    },
    {
      title: '동의와 제출',
      text: '필수 항목을 입력하고 동의에 체크하면 제출할 수 있습니다.',
      left: 4.3,
      top: 87.3,
      mobileShot: { screen: 'web-apply-mobile', crop: [16, 1320, 358, 214] },
    },
  ],
};

export const TOUR_QR: Tour = {
  shots: [{ screen: 'qr-pc', crop: [0, 0, 1200, 690] }],
  points: [
    {
      title: '기수 이름과 수업 시간',
      text: '로그인한 수강생이 속한 기수를 보여 줍니다.',
      left: 2.3,
      top: 28.4,
      mobileShot: { screen: 'qr-mobile', crop: [16, 130, 358, 194] },
    },
    {
      title: '출결 QR',
      text: '기수마다 하나이고 항상 표시합니다.',
      left: 67.1,
      top: 33.5,
      mobileShot: { screen: 'qr-mobile', crop: [30, 690, 330, 330] },
    },
    {
      title: '오늘 내 출결',
      text: '입실과 퇴실 시각, 판정 결과를 보여 줍니다.',
      left: 2.3,
      top: 60.7,
      mobileShot: { screen: 'qr-mobile', crop: [16, 378, 358, 214] },
    },
    {
      title: 'QR 스캔하기',
      text: '휴대폰 카메라로 PC 화면의 QR을 스캔합니다. 첫 스캔은 입실, 두 번째 스캔은 퇴실입니다.',
      left: 2.3,
      top: 70.4,
      mobileShot: { screen: 'qr-mobile', crop: [16, 452, 358, 214] },
    },
  ],
};

export const TOUR_DASHBOARD: Tour = {
  shots: [
    { screen: 'admin-dashboard', crop: [0, 0, 1440, 925] },
    { screen: 'admin-dashboard-bottom', crop: [0, 0, 1440, 364] },
  ],
  points: [
    {
      title: '금일 출결 요약',
      text: '오늘 출석률과 지각, 미확인 인원을 전체와 기수별로 봅니다.',
      left: 18.7,
      top: 21.9,
      mobileShot: { screen: 'admin-dashboard', crop: [270, 156, 470, 281] },
    },
    {
      title: '처리 대기',
      text: '확인할 신청, 문의, 미확인 출결, 신고의 건수입니다. 누르면 해당 목록으로 갑니다.',
      left: 71.7,
      top: 21.9,
      mobileShot: { screen: 'admin-dashboard', crop: [1050, 170, 348, 190] },
    },
    {
      title: '기수 요약 카드',
      text: '수업 중인 기수와 모집 중인 기수의 상태를 봅니다.',
      left: 18.7,
      top: 69.5,
      mobileShot: { screen: 'admin-dashboard', crop: [272, 588, 500, 299] },
    },
    {
      title: '주요 일정',
      text: '이번 주 일정을 모아 봅니다.',
      shotIndex: 1,
      left: 18.7,
      top: 11.3,
      mobileShot: { screen: 'admin-dashboard-bottom', crop: [274, 0, 374, 223] },
    },
    {
      title: '수강생 현황',
      text: '재적, 휴학, 하차, 수료 인원입니다.',
      shotIndex: 1,
      left: 45.1,
      top: 11.3,
      mobileShot: { screen: 'admin-dashboard-bottom', crop: [656, 0, 374, 223] },
    },
  ],
};

export const TOUR_APPLICATION: Tour = {
  shots: [{ screen: 'admin-application', crop: [0, 0, 1200, 984] }],
  points: [
    {
      title: '승인 · 불합격',
      text: '누르면 확인창을 거쳐 결과 메일이 발송됩니다.',
      left: 88.1,
      top: 12.6,
      mobileShot: { screen: 'admin-application', crop: [735, 102, 447, 267] },
    },
    {
      title: '신청 정보',
      text: '이름, 이메일, 지원 기수, 신청일과 지금 상태를 봅니다.',
      left: 23,
      top: 25.1,
      mobileShot: { screen: 'admin-application', crop: [272, 202, 400, 239] },
    },
    {
      title: '포트폴리오',
      text: '제출한 파일을 내려받습니다. 처리가 끝나면 파일은 삭제됩니다.',
      left: 60.7,
      top: 25.1,
      mobileShot: { screen: 'admin-application', crop: [740, 216, 400, 239] },
    },
    {
      title: '처리 이력',
      text: '접수부터 수강 확정까지 언제, 누가 처리했는지 남습니다.',
      left: 23,
      top: 72.9,
      mobileShot: { screen: 'admin-application', crop: [272, 676, 470, 281] },
    },
  ],
};

export const TOUR_ATTENDANCE: Tour = {
  shots: [{ screen: 'admin-attendance', crop: [0, 0, 1440, 1040] }],
  points: [
    {
      title: '과정 · 기수 · 날짜',
      text: '보고 싶은 수업을 고릅니다. 지난 날짜도 볼 수 있습니다.',
      left: 16.9,
      top: 20.4,
      mobileShot: { screen: 'admin-attendance', crop: [252, 172, 560, 334] },
    },
    {
      title: '자동 갱신',
      text: '오늘 수업은 새 스캔이 자동으로 나타나고 방금 들어온 기록을 강조합니다.',
      left: 83,
      top: 20.8,
      mobileShot: { screen: 'admin-attendance', crop: [1010, 190, 410, 245] },
    },
    {
      title: '입실 · 퇴실 결과',
      text: '시각과 함께 출석, 지각, 조퇴 같은 결과를 보여 줍니다.',
      left: 40.2,
      top: 49.6,
      mobileShot: { screen: 'admin-attendance', crop: [254, 488, 500, 299] },
    },
    {
      title: '출처',
      text: 'QR로 들어온 기록인지, 관리자가 수정한 기록인지 구분합니다.',
      left: 77.7,
      top: 49.6,
      mobileShot: { screen: 'admin-attendance', crop: [990, 490, 420, 251] },
    },
    {
      title: '수정',
      text: '사유를 적고 결과를 바꿉니다.',
      left: 88.2,
      top: 53.4,
      mobileShot: { screen: 'admin-attendance', crop: [1140, 540, 280, 167] },
    },
  ],
};

export const TOUR_NEWS: Tour = {
  shots: [{ screen: 'admin-news', crop: [0, 0, 1200, 1342] }],
  points: [
    {
      title: '임시저장 · 미리보기',
      text: '게시하기 전에 사용자 화면과 같은 모양으로 확인합니다.',
      left: 80.5,
      top: 7.3,
      mobileShot: { screen: 'admin-news', crop: [810, 86, 380, 227] },
    },
    {
      title: '제목과 썸네일',
      text: '홈과 뉴스 목록에 보이는 내용입니다.',
      left: 23,
      top: 18,
      mobileShot: { screen: 'admin-news', crop: [272, 202, 470, 281] },
    },
    {
      title: '본문 에디터',
      text: '제목, 인용, 이미지 같은 서식을 그대로 홈페이지에 보여 줍니다.',
      left: 23,
      top: 38.2,
      mobileShot: { screen: 'admin-news', crop: [272, 484, 480, 286] },
    },
    {
      title: '등록',
      text: '누르면 바로 홈페이지에 게시됩니다.',
      left: 82.7,
      top: 93.6,
      mobileShot: { screen: 'admin-news', crop: [900, 1172, 280, 167] },
    },
  ],
};

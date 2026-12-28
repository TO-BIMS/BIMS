// 자기소개와 회고는 팀원이 글을 줄 때까지 lorem ipsum으로 둔다 (ABT-04, 2026-12-27 PM 결정)
const LOREM_IPSUM =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

/** 팀원 3명 (이름, 역할, 맡은 일 원문은 about-texts.md 1절) */
export const TEAM_MEMBERS = [
  {
    name: '이소망',
    role: 'PM · 기획 · 풀스택',
    introduction: LOREM_IPSUM,
    tasks: [
      { title: '기획', items: ['콘텐츠 기획서', '개발 가이드', '화면설계서 브리프', '기능 명세'] },
      { title: 'MCP 기반 Figma 디자인', items: ['시안 디자인 최적화', '소개 사이트 디자인'] },
      { title: '백엔드', items: ['모든 API와 DB', '인증', '파일 업로드', '이메일'] },
      { title: '프론트엔드', items: ['공통 컴포넌트', '팀원 담당 외 모든 화면'] },
      { title: '인프라', items: ['저장소', '배포', 'CI/CD', '분석 도구'] },
    ],
    retrospective: LOREM_IPSUM,
  },
  {
    name: '김효경',
    role: '디자인 · 프론트엔드',
    introduction: LOREM_IPSUM,
    tasks: [
      { title: '디자인', items: ['Figma 디자인', '디자인 시스템(Figma Variables)'] },
      { title: '관리자 화면', items: ['대시보드', '캘린더', '출결 현황', '미확인 출결'] },
    ],
    retrospective: LOREM_IPSUM,
  },
  {
    name: '안경찬',
    role: '프론트엔드',
    introduction: LOREM_IPSUM,
    tasks: [
      { title: '홈페이지 화면', items: ['커뮤니티', '후기', '뉴스', '문의'] },
      {
        title: '관리자 화면',
        items: ['배너 · 뉴스 · 인터뷰', '게시판 관리', '회원 관리', '문의 관리'],
      },
    ],
    retrospective: LOREM_IPSUM,
  },
];

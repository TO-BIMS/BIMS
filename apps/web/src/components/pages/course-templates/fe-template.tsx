import type { CohortPage } from '@/lib/schema/courses';

import { CourseTemplate, type TemplateContent } from './course-template';

// 문구 원문: docs/planning/course-template-texts.md. 문장을 바꾸지 않는다
const CONTENT: TemplateContent = {
  hero: {
    titleLines: ['사용자가 쓰는 화면을', '끝까지 만드는 프론트엔드'],
    description: '24주 동안 웹 기초부터 React, 팀 프로젝트와 배포까지 함께합니다.',
  },
  features: [
    {
      title: '화면부터 배포까지',
      description: 'HTML·CSS 기초에서 시작해 React로 서비스를 만들고 직접 배포합니다.',
    },
    {
      title: '팀 프로젝트 두 번',
      description: '기획·디자인·백엔드 동료와 실제 협업 흐름으로 두 번의 프로젝트를 합니다.',
    },
    {
      title: '코드 리뷰와 회고',
      description: '매주 현업 멘토의 코드 리뷰와 회고로 습관처럼 성장합니다.',
    },
  ],
  curriculum: [
    {
      weeks: '1–4주',
      title: '웹 기초',
      description: '브라우저가 화면을 그리는 원리부터 익힙니다.',
      topics: [
        '시맨틱 HTML과 웹 접근성',
        'Flex · Grid 반응형 레이아웃',
        'JavaScript 문법과 DOM 조작',
        'Git · GitHub 협업 흐름',
      ],
      skills: ['HTML', 'CSS', 'JavaScript', 'Git'],
      result: '반응형 자기소개 페이지',
    },
    {
      weeks: '5–10주',
      title: 'React 핵심',
      description: '컴포넌트로 생각하고 상태를 다루는 법을 배웁니다.',
      topics: [
        '컴포넌트 설계와 Props',
        '상태 · 이펙트 · 커스텀 훅',
        '라우팅과 API 연동',
        'TypeScript 기초',
      ],
      skills: ['React', 'TypeScript', 'React Router'],
      result: '영화 검색 웹앱',
    },
    {
      weeks: '11–16주',
      title: '팀 프로젝트 ①',
      description: '기획 · 디자인 · 백엔드 동료와 4인 1팀으로 만듭니다.',
      topics: [
        '기획서와 와이어프레임',
        '백엔드와 API 명세 맞추기',
        '매주 코드 리뷰와 회고',
        'Vercel 배포',
      ],
      skills: ['Next.js', 'Figma', 'Vercel'],
      result: '팀 서비스 1차 배포',
    },
    {
      weeks: '17–24주',
      title: '팀 프로젝트 ② · 취업 준비',
      description: '서비스를 다듬고 나를 설명하는 자료를 만듭니다.',
      topics: [
        '성능 측정과 개선',
        '단위 · 통합 테스트',
        '포트폴리오와 이력서 첨삭',
        '모의 면접 2회',
      ],
      skills: ['Jest', 'Lighthouse', 'Storybook'],
      result: '포트폴리오 · 이력서',
    },
  ],
  projects: [
    {
      weeks: '11–16주 · 6주',
      title: '팀 프로젝트 ① · 기획부터 배포까지',
      description:
        '주제를 정하고 기획서와 와이어프레임을 만든 뒤, 백엔드 동료와 API를 맞추며 기능을 하나씩 완성합니다. 매주 스프린트 리뷰에서 멘토의 피드백을 받고, 마지막 주에는 실제 도메인에 배포해 시연회에서 발표합니다.',
      methods: ['FE 2 + BE 2 · 4인 1팀', '주 1회 스프린트 리뷰', '현업 멘토 코드 리뷰'],
      results: ['기획서 · 와이어프레임', 'API 명세서', '배포된 서비스 URL', '팀 회고 문서'],
      examples: [
        {
          name: '스터디메이트',
          badge: 'FE 15',
          description: '동네 스터디 모임을 찾고 출석을 기록하는 서비스',
          image: 'template-project-1.webp',
        },
        {
          name: '냉장고 파먹기',
          badge: 'FE 14',
          description: '남은 재료를 입력하면 레시피를 추천해 주는 웹앱',
          image: 'template-project-2.webp',
        },
      ],
    },
    {
      weeks: '17–24주 · 8주',
      title: '팀 프로젝트 ② · 실사용자 운영',
      description:
        '디자이너까지 함께하는 5인 팀으로 2주마다 새 버전을 내보내고, 실제 사용자를 모아 사용 데이터와 피드백을 확인합니다. 느린 화면은 측정해서 고치고 테스트 코드로 서비스를 단단하게 다듬은 뒤, 기업 담당자 앞에서 최종 발표를 합니다.',
      methods: ['FE 2 + BE 2 + 디자이너', '2주 단위 릴리스', '기업 담당자 발표 2회'],
      results: [
        '사용자 피드백 반영 기록',
        '성능 개선 전후 비교',
        '테스트 코드',
        '포트폴리오용 회고',
      ],
      examples: [
        {
          name: '예약 노트',
          badge: 'FE 15',
          description: '동네 카페 사장님을 위한 예약 · 대기 관리 대시보드',
          image: 'template-project-3.webp',
        },
        {
          name: '펫닥 지도',
          badge: 'FE 14',
          description: '지금 문 연 동물병원을 지도에서 찾는 서비스',
          image: 'template-project-4.webp',
        },
      ],
    },
  ],
  faqs: [
    {
      question: '개발 경험이 전혀 없어도 들을 수 있나요?',
      answer:
        '네. 1단계 웹 기초부터 시작합니다. 다만 수업 진도가 빠른 편이라 수업 전 HTML·CSS를 가볍게 훑어보시길 권합니다.',
    },
    {
      question: '노트북이 필요한가요?',
      answer: '개인 노트북이 필요합니다. 운영체제는 Windows, macOS 모두 괜찮습니다.',
    },
  ],
};

/** WEB-02 프론트엔드 개발자 과정 템플릿 */
export const FeTemplate = (cohort: CohortPage) => (
  <CourseTemplate cohort={cohort} content={CONTENT} />
);

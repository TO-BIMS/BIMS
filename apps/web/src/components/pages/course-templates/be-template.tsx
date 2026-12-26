import type { CohortPage } from '@/lib/schema/courses';

import { CourseTemplate, type TemplateContent } from './course-template';

// 문구 원문: docs/planning/course-template-texts.md. 문장을 바꾸지 않는다
const CONTENT: TemplateContent = {
  hero: {
    titleLines: ['서비스 뒤에서 데이터를', '안전하게 지키는 백엔드'],
    description: '24주 동안 Java 기초부터 Spring, 팀 프로젝트와 운영까지 함께합니다.',
  },
  features: [
    {
      title: 'API부터 운영까지',
      description: 'Java 문법에서 시작해 Spring Boot로 API를 만들고 클라우드에 직접 배포합니다.',
    },
    {
      title: '팀 프로젝트 두 번',
      description: '기획·디자인·프론트엔드 동료와 실제 협업 흐름으로 두 번의 프로젝트를 합니다.',
    },
    {
      title: '코드 리뷰와 회고',
      description: '매주 현업 멘토의 코드 리뷰와 회고로 습관처럼 성장합니다.',
    },
  ],
  curriculum: [
    {
      weeks: '1–4주',
      title: 'Java와 CS 기초',
      description: '코드가 서버에서 실행되는 원리부터 익힙니다.',
      topics: [
        'Java 문법과 객체지향',
        '자료구조와 알고리즘 기초',
        'HTTP와 네트워크 기본',
        'Git · GitHub 협업 흐름',
      ],
      skills: ['Java', 'Linux', 'SQL', 'Git'],
      result: '콘솔 도서 관리 프로그램',
    },
    {
      weeks: '5–10주',
      title: 'Spring 핵심',
      description: '요청을 받아 데이터를 돌려주는 서버를 만듭니다.',
      topics: [
        'REST API 설계',
        'JPA와 데이터 모델링',
        '인증 · 인가와 보안 기초',
        '테스트 코드 작성',
      ],
      skills: ['Spring Boot', 'JPA', 'MySQL'],
      result: '게시판 REST API 서버',
    },
    {
      weeks: '11–16주',
      title: '팀 프로젝트 ①',
      description: '기획 · 디자인 · 프론트엔드 동료와 4인 1팀으로 만듭니다.',
      topics: [
        '기획서와 ERD 설계',
        '프론트엔드와 API 명세 맞추기',
        '매주 코드 리뷰와 회고',
        'AWS 배포',
      ],
      skills: ['Docker', 'AWS', 'Nginx'],
      result: '팀 서비스 1차 배포',
    },
    {
      weeks: '17–24주',
      title: '팀 프로젝트 ② · 취업 준비',
      description: '서비스를 운영하며 나를 설명하는 자료를 만듭니다.',
      topics: [
        '성능 측정과 쿼리 개선',
        'CI/CD 파이프라인',
        '포트폴리오와 이력서 첨삭',
        '모의 면접 2회',
      ],
      skills: ['Redis', 'GitHub Actions', 'nGrinder'],
      result: '포트폴리오 · 이력서',
    },
  ],
  projects: [
    {
      weeks: '11–16주 · 6주',
      title: '팀 프로젝트 ① · 기획부터 배포까지',
      description:
        '주제를 정하고 ERD와 API 명세를 설계한 뒤, 프론트엔드 동료와 화면에 필요한 데이터를 맞추며 기능을 하나씩 완성합니다. 매주 스프린트 리뷰에서 멘토의 피드백을 받고, 마지막 주에는 실제 서버에 배포해 시연회에서 발표합니다.',
      methods: ['BE 2 + FE 2 · 4인 1팀', '주 1회 스프린트 리뷰', '현업 멘토 코드 리뷰'],
      results: ['ERD · 기획서', 'API 명세서', '배포된 서비스 URL', '팀 회고 문서'],
      examples: [
        {
          name: '스터디메이트',
          badge: 'BE 7',
          description: '동네 스터디 모임을 찾고 출석을 기록하는 서비스',
          image: 'template-project-1.webp',
        },
        {
          name: '냉장고 파먹기',
          badge: 'BE 6',
          description: '남은 재료를 입력하면 레시피를 추천해 주는 웹앱',
          image: 'template-project-2.webp',
        },
      ],
    },
    {
      weeks: '17–24주 · 8주',
      title: '팀 프로젝트 ② · 실사용자 운영',
      description:
        '디자이너까지 함께하는 5인 팀으로 2주마다 새 버전을 내보내고, 실제 사용자를 받으며 서버 지표와 로그를 확인합니다. 느린 API는 측정해서 고치고 테스트 코드와 모니터링으로 서비스를 단단하게 다듬은 뒤, 기업 담당자 앞에서 최종 발표를 합니다.',
      methods: ['BE 2 + FE 2 + 디자이너', '2주 단위 릴리스', '기업 담당자 발표 2회'],
      results: [
        '서버 모니터링 대시보드',
        'API 응답 속도 개선 기록',
        '테스트 코드',
        '포트폴리오용 회고',
      ],
      examples: [
        {
          name: '예약 노트',
          badge: 'BE 7',
          description: '동네 카페 사장님을 위한 예약 · 대기 관리 대시보드',
          image: 'template-project-3.webp',
        },
        {
          name: '펫닥 지도',
          badge: 'BE 6',
          description: '지금 문 연 동물병원을 지도에서 찾는 서비스',
          image: 'template-project-4.webp',
        },
      ],
    },
  ],
  faqs: [
    {
      question: '프론트엔드를 몰라도 되나요?',
      answer:
        '네. 서버 개발에 필요한 내용부터 배웁니다. 팀 프로젝트에서 화면과 API를 맞추는 방법도 함께 다룹니다.',
    },
    {
      question: '노트북이 필요한가요?',
      answer: '개인 노트북이 필요합니다. 운영체제는 Windows, macOS 모두 괜찮습니다.',
    },
  ],
};

/** WEB-02 백엔드 개발자 과정 템플릿 */
export const BeTemplate = (cohort: CohortPage) => (
  <CourseTemplate cohort={cohort} content={CONTENT} />
);

import type { CohortPage } from '@/lib/schema/courses';

import { CourseTemplate, type TemplateContent } from './course-template';

// 문구 원문: docs/planning/course-template-texts.md. 문장을 바꾸지 않는다
const CONTENT: TemplateContent = {
  hero: {
    titleLines: ['데이터와 모델을', '서비스로 만드는 AI 개발'],
    description: '24주 동안 Python 기초부터 LLM 활용, 팀 프로젝트와 배포까지 함께합니다.',
  },
  features: [
    {
      title: '데이터부터 배포까지',
      description: 'Python과 데이터 분석에서 시작해 모델을 API로 만들고 직접 배포합니다.',
    },
    {
      title: '팀 프로젝트 두 번',
      description: '기획·프론트엔드·백엔드 동료와 실제 협업 흐름으로 두 번의 프로젝트를 합니다.',
    },
    {
      title: '코드 리뷰와 회고',
      description: '매주 현업 멘토의 코드 리뷰와 회고로 습관처럼 성장합니다.',
    },
  ],
  curriculum: [
    {
      weeks: '1–4주',
      title: 'Python과 데이터 기초',
      description: '데이터를 읽고 다루는 법부터 익힙니다.',
      topics: [
        'Python 문법과 자료구조',
        'Pandas로 데이터 정리',
        'SQL 기초와 시각화',
        'Git · GitHub 협업 흐름',
      ],
      skills: ['Python', 'Pandas', 'SQL', 'Git'],
      result: '공공데이터 분석 리포트',
    },
    {
      weeks: '5–10주',
      title: '머신러닝 · LLM 핵심',
      description: '모델을 학습하고 LLM을 서비스에 붙이는 법을 배웁니다.',
      topics: [
        '머신러닝 모델 학습과 평가',
        'LLM API와 프롬프트 설계',
        'RAG와 벡터 검색',
        'FastAPI로 모델 서빙',
      ],
      skills: ['scikit-learn', 'PyTorch', 'FastAPI'],
      result: '문서 질의응답 챗봇',
    },
    {
      weeks: '11–16주',
      title: '팀 프로젝트 ①',
      description: '기획 · 프론트엔드 · 백엔드 동료와 4인 1팀으로 만듭니다.',
      topics: [
        '기획서와 데이터 수집 계획',
        '백엔드와 API 명세 맞추기',
        '매주 코드 리뷰와 회고',
        '모델 API 배포',
      ],
      skills: ['LangChain', 'Docker', 'AWS'],
      result: '팀 서비스 1차 배포',
    },
    {
      weeks: '17–24주',
      title: '팀 프로젝트 ② · 취업 준비',
      description: '서비스를 다듬고 나를 설명하는 자료를 만듭니다.',
      topics: [
        '모델 성능 평가와 개선',
        '비용 · 응답 속도 측정',
        '포트폴리오와 이력서 첨삭',
        '모의 면접 2회',
      ],
      skills: ['MLflow', 'W&B', 'Grafana'],
      result: '포트폴리오 · 이력서',
    },
  ],
  projects: [
    {
      weeks: '11–16주 · 6주',
      title: '팀 프로젝트 ① · 기획부터 배포까지',
      description:
        '주제를 정하고 데이터를 모은 뒤, 프론트엔드·백엔드 동료와 API를 맞추며 AI 기능을 하나씩 완성합니다. 매주 스프린트 리뷰에서 멘토의 피드백을 받고, 마지막 주에는 실제 도메인에 배포해 시연회에서 발표합니다.',
      methods: ['AI 2 + FE 1 + BE 1 · 4인 1팀', '주 1회 스프린트 리뷰', '현업 멘토 코드 리뷰'],
      results: ['데이터 수집 · 정제 기록', '모델 평가 리포트', '배포된 서비스 URL', '팀 회고 문서'],
      examples: [
        {
          name: '스터디메이트',
          badge: 'AI 1',
          description: '출석 패턴을 분석해 맞는 스터디를 추천하는 서비스',
          image: 'template-project-1.webp',
        },
        {
          name: '냉장고 파먹기',
          badge: 'AI 1',
          description: '냉장고 사진으로 재료를 인식해 레시피를 추천하는 웹앱',
          image: 'template-project-2.webp',
        },
      ],
    },
    {
      weeks: '17–24주 · 8주',
      title: '팀 프로젝트 ② · 실사용자 운영',
      description:
        '디자이너까지 함께하는 5인 팀으로 2주마다 새 버전을 내보내고, 실제 사용자의 질문과 피드백으로 답변 품질을 확인합니다. 응답 속도와 비용을 측정해서 고치고 평가 데이터셋으로 서비스를 단단하게 다듬은 뒤, 기업 담당자 앞에서 최종 발표를 합니다.',
      methods: ['AI 2 + FE 1 + BE 1 + 디자이너', '2주 단위 릴리스', '기업 담당자 발표 2회'],
      results: [
        '사용자 피드백 반영 기록',
        '모델 성능 전후 비교',
        '평가 데이터셋',
        '포트폴리오용 회고',
      ],
      examples: [
        {
          name: '예약 노트',
          badge: 'AI 1',
          description: '예약 데이터로 붐비는 시간을 예측하는 카페 대시보드',
          image: 'template-project-3.webp',
        },
        {
          name: '펫닥 지도',
          badge: 'AI 1',
          description: '증상을 물으면 가까운 동물병원을 안내하는 챗봇',
          image: 'template-project-4.webp',
        },
      ],
    },
  ],
  faqs: [
    {
      question: '수학이나 머신러닝 지식이 필요한가요?',
      answer:
        '미리 알 필요는 없습니다. 머신러닝은 2단계에서 기초부터 배우고, 만들어진 AI를 서비스에 활용하는 방법을 더 많이 다룹니다.',
    },
    {
      question: '웹 개발 경험이 있어야 하나요?',
      answer:
        '없어도 됩니다. 1단계 Python 기초부터 시작합니다. 웹 화면을 만드는 일이 더 궁금하다면 프론트엔드 개발자 과정을 추천합니다.',
    },
  ],
};

/** WEB-02 AI 서비스 개발자 과정 템플릿 */
export const AiTemplate = (cohort: CohortPage) => (
  <CourseTemplate cohort={cohort} content={CONTENT} />
);

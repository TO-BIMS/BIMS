import type { CmsPostStatus } from '@repo/db/constants';

import type { CmsPostDetail } from '@/lib/schema/cms';

// 응답 때 계산하는 isNew를 빼고, 01번 cms_posts의 status·createdAt을 더한 저장 모양
export type MockCmsPostRecord = Omit<CmsPostDetail, 'isNew'> & {
  status: CmsPostStatus;
  createdAt: string;
};

const SEEDS: { title: string; cohortBadge: string; status?: CmsPostStatus }[] = [
  { title: '비전공자에서 프론트엔드 개발자로, 6개월의 기록', cohortBadge: 'FE 16' },
  { title: '팀 프로젝트에서 배운 협업의 진짜 의미', cohortBadge: 'BE 12' },
  { title: '첫 배포를 마치던 날, 서버 로그를 보며 울컥했던 이야기', cohortBadge: 'BE 12' },
  { title: '매일 아침 코드 리뷰가 바꾼 나의 습관', cohortBadge: 'FE 16' },
  { title: '아직 다듬는 중인 인터뷰', cohortBadge: 'FE 16', status: 'DRAFT' },
  { title: '데이터 분석가를 꿈꾸며 시작한 AI 과정', cohortBadge: 'AI 3' },
  { title: '수료 후 첫 면접에서 받은 질문들', cohortBadge: 'FE 15' },
  { title: '비공개로 돌린 인터뷰', cohortBadge: 'BE 11', status: 'HIDDEN' },
  { title: '포트폴리오를 세 번 갈아엎은 이유', cohortBadge: 'FE 15' },
  { title: '멘토님께 가장 많이 들은 한마디', cohortBadge: 'BE 11' },
  { title: '부트캠프 6개월, 하루 일과를 공개합니다', cohortBadge: 'AI 3' },
  { title: '취업보다 중요했던 것: 함께 공부한 동기들', cohortBadge: 'FE 14' },
  { title: '새벽 두 시의 디버깅이 남긴 것', cohortBadge: 'BE 10' },
  { title: '다시 돌아가도 이 과정을 선택할 이유', cohortBadge: 'FE 14' },
];

const DAY_MS = 24 * 60 * 60 * 1000;
const FIRST_DATE = Date.UTC(2026, 10, 11, 1);

const toContentHtml = (title: string) =>
  [
    `<h2>${title}</h2>`,
    '<p>처음 과정을 시작할 때는 모든 것이 낯설었습니다. 매일 조금씩 쌓은 기록이 지금의 저를 만들었어요.</p>',
    '<h3>가장 기억에 남는 순간</h3>',
    '<p>팀원들과 밤늦게까지 문제를 붙잡고 있다가, 마침내 해결했을 때의 기쁨을 잊을 수 없습니다.</p>',
    '<blockquote>포기하지 않으면 결국 길이 보인다는 걸 배웠어요.</blockquote>',
    '<p>후배 수강생들에게도 그 경험을 꼭 해 보라고 말해 주고 싶습니다.</p>',
  ].join('');

const createRecords = (): MockCmsPostRecord[] =>
  SEEDS.map((seed, index) => {
    const date = new Date(FIRST_DATE + index * DAY_MS).toISOString();
    return {
      id: (index + 1).toString(16).padStart(24, '64d0'),
      type: 'INTERVIEW',
      title: seed.title,
      // shortcut: 가짜 이미지 파일이 없어 썸네일은 모두 null(화면 기본 이미지), 업로드 목업이 생기면 채운다
      thumbnailUrl: null,
      excerpt: '처음 과정을 시작할 때는 모든 것이 낯설었습니다.',
      publishedAt: date,
      cohortBadge: seed.cohortBadge,
      contentHtml: toContentHtml(seed.title),
      status: seed.status ?? 'PUBLISHED',
      createdAt: date,
    };
  });

const NEWS_SEEDS: { title: string; status?: CmsPostStatus }[] = [
  { title: 'T/O Camp FE 17기 모집을 시작합니다' },
  { title: '12월 수료식 현장 스케치' },
  { title: '현직 개발자 초청 특강: 신입 개발자의 첫 1년' },
  { title: '겨울방학 단기 특강 일정 안내' },
  { title: '아직 다듬는 중인 뉴스', status: 'DRAFT' },
  { title: 'AI 과정 커리큘럼이 새로워졌습니다' },
  { title: '협력 기업 채용 연계 프로그램 안내' },
  { title: 'BE 12기 팀 프로젝트 발표회 후기' },
  { title: '수강생 학습 공간 리모델링 완료' },
  { title: '가을 해커톤 수상 팀 소개' },
  { title: 'T/O Camp 운영 시간 변경 안내' },
];

// isNew(createdAt 30일 이내)가 늘 보이도록 지금부터 5일 간격으로 거슬러 날짜를 만든다
const createNewsRecords = (): MockCmsPostRecord[] =>
  NEWS_SEEDS.map((seed, index) => {
    const date = new Date(Date.now() - index * 5 * DAY_MS).toISOString();
    return {
      id: (index + 1).toString(16).padStart(24, '64e0'),
      type: 'NEWS',
      title: seed.title,
      thumbnailUrl: null,
      excerpt: 'T/O Camp의 새로운 소식을 전해 드립니다.',
      publishedAt: date,
      cohortBadge: null,
      contentHtml: `<h2>${seed.title}</h2><p>T/O Camp의 새로운 소식을 전해 드립니다.</p>`,
      status: seed.status ?? 'PUBLISHED',
      createdAt: date,
    };
  });

export const mockCmsPosts: MockCmsPostRecord[] = [...createRecords(), ...createNewsRecords()];

/** 테스트마다 처음 상태로 되돌린다 */
export const resetCmsDb = () => {
  mockCmsPosts.splice(0, mockCmsPosts.length, ...createRecords(), ...createNewsRecords());
};

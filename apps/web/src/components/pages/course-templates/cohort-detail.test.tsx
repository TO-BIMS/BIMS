import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { trackEvent } from '@/lib/analytics';
import { courseKeys } from '@/lib/query/query-key';
import type { CohortPage, CohortSummary } from '@/lib/schema/courses';

import { CohortDetail } from './cohort-detail';

// 모집 상태별 버튼·문구, 강사 수별 배치, 기수 선택 이동을 확인한다. 데이터는 쿼리 캐시에 미리 넣는다
const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }), notFound: vi.fn() }));
vi.mock('@/lib/analytics', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  trackEvent: vi.fn(),
}));

const ID = '6751a1b2c3d4e5f6a7b8c9d0';
const summary: CohortSummary = {
  id: ID,
  number: 16,
  name: 'FE 16기',
  recruitState: 'OPEN',
  recruitStartAt: '2026-12-01T00:00:00.000Z',
  recruitEndAt: '2027-02-28T00:00:00.000Z',
  startDate: '2027-03-09',
  endDate: '2027-08-28',
  classTime: { days: ['MON', 'WED'], start: '19:00', end: '22:00' },
  capacity: 30,
};
const cohort: CohortPage = {
  ...summary,
  course: { slug: 'frontend', code: 'FE', name: '프론트엔드 개발자 과정', templateKey: 'fe' },
  cohortId: ID,
  cohortName: 'FE 16기',
  instructors: [],
  applyHref: `/apply/${ID}`,
  interviews: [],
};
const instructor = (name: string) => ({ name, imageUrl: `https://cdn.example.com/${name}.webp` });

let container: HTMLDivElement;
let root: Root;

const renderDetail = async (overrides: Partial<CohortPage> = {}) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  queryClient.setQueryData(courseKeys.cohort('frontend', 16), { ...cohort, ...overrides });
  queryClient.setQueryData(courseKeys.detail('frontend'), {
    slug: 'frontend',
    code: 'FE',
    name: '프론트엔드 개발자 과정',
    summary: '',
    cohorts: [summary, { ...summary, number: 15, name: 'FE 15기' }],
    redirectCohortNo: 16,
  });
  await act(async () => {
    root.render(
      <QueryClientProvider client={queryClient}>
        <CohortDetail slug="frontend" cohortNo={16} />
      </QueryClientProvider>,
    );
  });
};
const applyLinks = () => container.querySelectorAll(`a[href="/apply/${ID}"]`);
const disabledLabels = () =>
  [...container.querySelectorAll('button:disabled')].map((button) => button.textContent);
const instructorImages = () => [
  ...container.querySelectorAll<HTMLImageElement>('img[alt$="강사님의 프로필 이미지"]'),
];

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  push.mockReset();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('CohortDetail 모집 상태', () => {
  it('모집 중이면 기수 선택 줄·Hero·하단 버튼이 모두 신청 폼으로 간다', async () => {
    await renderDetail();
    expect(applyLinks()).toHaveLength(3);
    expect(disabledLabels()).toEqual([]);
    expect(container.textContent).toContain('FE 16기 모집이 진행 중이에요');
    expect(container.textContent).toContain(
      '모집 마감 2027.02.28 · 회원가입 없이 바로 신청할 수 있어요.',
    );
  });

  it('신청하기를 누르면 enroll_click을 한 번 보낸다', async () => {
    await renderDetail();
    // 이 테스트에는 라우터가 없어 이동은 막고 이벤트만 본다
    container.addEventListener('click', (event) => event.preventDefault(), { capture: true });
    await act(async () => (applyLinks()[0] as HTMLAnchorElement).click());
    expect(vi.mocked(trackEvent).mock.calls).toEqual([['enroll_click']]);
  });

  it('모집 예정이면 버튼 3개가 모두 비활성이다', async () => {
    await renderDetail({ recruitState: 'UPCOMING' });
    expect(applyLinks()).toHaveLength(0);
    expect(disabledLabels()).toEqual(['모집 예정', '모집 예정', '모집 예정']);
    expect(container.textContent).toContain('FE 16기 모집이 곧 시작돼요');
    expect(container.textContent).toContain('모집이 시작되면 신청할 수 있어요.');
  });

  it('모집 마감이면 버튼 3개가 모두 비활성이다', async () => {
    await renderDetail({ recruitState: 'CLOSED' });
    expect(applyLinks()).toHaveLength(0);
    expect(disabledLabels()).toEqual(['모집 마감', '모집 마감', '모집 마감']);
    expect(container.textContent).toContain('FE 16기 모집이 마감되었어요');
    expect(container.textContent).toContain(
      '다음 기수 모집이 열리면 이 페이지에서 바로 신청할 수 있어요.',
    );
  });
});

describe('CohortDetail 데이터', () => {
  it('강사와 후기가 없으면 두 구역을 그리지 않는다', async () => {
    await renderDetail();
    expect(container.textContent).not.toContain('이번 기수를 함께할 강사진');
    expect(container.textContent).not.toContain('먼저 수료한 선배들의 이야기');
  });

  it('강사가 1명이면 16:9 한 장으로 보인다', async () => {
    await renderDetail({ instructors: [instructor('김하나')] });
    expect(instructorImages().map((image) => image.alt)).toEqual(['김하나 강사님의 프로필 이미지']);
    expect(instructorImages()[0]?.className).toContain('aspect-video');
  });

  it('강사가 2명이면 3:4 카드 두 장으로 보인다', async () => {
    await renderDetail({ instructors: [instructor('김하나'), instructor('이둘')] });
    expect(instructorImages()).toHaveLength(2);
    expect(instructorImages().every((image) => image.className.includes('aspect-3/4'))).toBe(true);
  });

  it('960시간 아래에 기수의 수업 시간을 보인다', async () => {
    await renderDetail();
    expect(container.querySelector('#curriculum')?.textContent).toContain(
      '960시간월·수 19:00 ~ 22:00',
    );
  });

  it('templateKey에 맞는 과정 문구를 보인다', async () => {
    await renderDetail({ course: { ...cohort.course, templateKey: 'ai' } });
    expect(container.querySelector('h1')?.textContent).toBe(
      '데이터와 모델을서비스로 만드는 AI 개발',
    );
  });

  it('기수를 고르면 그 기수 주소로 간다', async () => {
    await renderDetail();
    const select = container.querySelector<HTMLSelectElement>('select[aria-label="기수"]')!;
    expect([...select.options].map((option) => option.text)).toEqual(['FE 16기', 'FE 15기']);

    act(() => {
      select.value = '15';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(push).toHaveBeenCalledWith('/courses/frontend/15');
  });
});

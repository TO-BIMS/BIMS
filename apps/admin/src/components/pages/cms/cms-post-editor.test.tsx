import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getCohorts } from '@/api/cohorts';
import { CMS_PREVIEW_STORAGE_KEY } from '@/lib/constants';
import type { AdminCmsPostDetail } from '@/lib/schema/cms';
import type { AdminCohortListItem } from '@/lib/schema/cohorts';

import { CmsPostEditor } from './cms-post-editor';

vi.mock('@/api/cohorts', () => ({ getCohorts: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));

const COHORT: AdminCohortListItem = {
  id: 'cohort-16',
  courseId: 'course-1',
  courseName: '프론트엔드',
  courseCode: 'FE',
  number: 16,
  name: 'FE 16기',
  status: 'ENDED',
  recruitState: 'CLOSED',
  recruitStartAt: '2026-01-01T00:00:00.000Z',
  recruitEndAt: '2026-01-31T00:00:00.000Z',
  startDate: '2026-02-01',
  endDate: '2026-07-31',
  capacity: 30,
  studentCount: 20,
  applicationCount: 40,
  acceptedCount: 0,
  createdAt: '2026-12-01T00:00:00.000Z',
};

const INTERVIEW: AdminCmsPostDetail = {
  id: 'post-1',
  type: 'INTERVIEW',
  title: '수료생 인터뷰',
  status: 'PUBLISHED',
  thumbnailUrl: null,
  publishedAt: '2026-12-01T01:00:00.000Z',
  updatedAt: '2026-12-11T01:00:00.000Z',
  author: { id: 'admin-1', name: '이수진' },
  // 저장된 뱃지가 아니라 지금 고른 기수로 만드는지 보려고 다르게 둔다
  cohortBadge: 'BE 1',
  contentHtml: '<p>본문</p>',
  imageKeys: [],
  thumbnailKey: null,
  cohortId: 'cohort-16',
  hiddenAt: null,
  isNew: false,
};

const NEWS: AdminCmsPostDetail = {
  ...INTERVIEW,
  type: 'NEWS',
  cohortBadge: null,
  cohortId: null,
};

const NOW = '2026-12-22T03:00:00.000Z';

let container: HTMLDivElement;
let root: Root;

/** 편집 화면을 그리고 "미리보기"를 눌러, 새 탭으로 넘긴 값을 돌려준다 */
const openPreview = async (props: ComponentProps<typeof CmsPostEditor>) => {
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <CmsPostEditor {...props} />
      </QueryClientProvider>,
    ),
  );
  const button = [...container.querySelectorAll('button')].find(
    ({ textContent }) => textContent === '미리보기',
  );
  await act(async () => button?.click());
  return JSON.parse(sessionStorage.getItem(CMS_PREVIEW_STORAGE_KEY) ?? 'null');
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(NOW) });
  vi.stubGlobal('open', vi.fn());
  vi.mocked(getCohorts).mockResolvedValue([COHORT]);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  sessionStorage.clear();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('CmsPostEditor 미리보기', () => {
  it('저장 전 새 뉴스는 오늘 날짜와 NEW를 붙여 새 탭으로 연다', async () => {
    const preview = await openPreview({ type: 'NEWS' });

    expect(preview).toMatchObject({ publishedAt: NOW, isNew: true, cohortBadge: null });
    expect(window.open).toHaveBeenCalledWith('/cms/preview');
  });

  it('저장 전 새 인터뷰에는 NEW를 붙이지 않는다', async () => {
    expect(await openPreview({ type: 'INTERVIEW' })).toMatchObject({ isNew: false });
  });

  it('인터뷰의 기수 뱃지는 지금 고른 기수의 과정 코드와 번호로 만든다', async () => {
    const preview = await openPreview({ type: 'INTERVIEW', post: INTERVIEW });

    expect(preview).toMatchObject({
      title: '수료생 인터뷰',
      cohortBadge: 'FE 16',
      publishedAt: INTERVIEW.publishedAt,
    });
  });

  it('저장된 글의 NEW는 서버가 준 값을 그대로 쓴다', async () => {
    const preview = await openPreview({ type: 'NEWS', post: NEWS });

    expect(preview).toMatchObject({ isNew: false, cohortBadge: null });
  });

  it('게시한 적 없는 글은 마지막 저장일이 아니라 오늘 날짜로 보여 준다', async () => {
    const draft: AdminCmsPostDetail = { ...NEWS, status: 'DRAFT', publishedAt: null, isNew: true };
    const preview = await openPreview({ type: 'NEWS', post: draft });

    expect(preview).toMatchObject({ publishedAt: NOW, isNew: true });
  });
});

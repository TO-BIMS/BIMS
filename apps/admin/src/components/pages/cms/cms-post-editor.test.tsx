import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { createCmsPost, publishCmsPost, updateCmsPost } from '@/api/cms';
import { getCohorts } from '@/api/cohorts';
import { CMS_PREVIEW_STORAGE_KEY } from '@/lib/constants';
import type { AdminCmsPostDetail } from '@/lib/schema/cms';
import type { AdminCohortListItem } from '@/lib/schema/cohorts';

import { CmsPostEditor } from './cms-post-editor';

vi.mock('@/api/cms', () => ({
  createCmsPost: vi.fn(),
  publishCmsPost: vi.fn(),
  updateCmsPost: vi.fn(),
  hideCmsPost: vi.fn(),
  deleteCmsPost: vi.fn(),
}));
// 본문 에디터 대신 누르면 본문이 채워지는 버튼을 쓴다
vi.mock('@repo/ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@repo/ui')>()),
  RichTextEditor: ({ onChange }: { onChange: (html: string) => void }) => (
    <button type="button" onClick={() => onChange('<p>본문</p>')}>
      본문 입력
    </button>
  ),
}));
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

const renderEditor = async (props: ComponentProps<typeof CmsPostEditor>) => {
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <CmsPostEditor {...props} />
      </QueryClientProvider>,
    ),
  );
  // 저장된 기수가 있으면 기수 목록을 받아 이름이 보일 때까지 기다린다
  if (props.post?.cohortId) {
    await vi.waitFor(() => expect(container.textContent).toContain(COHORT.name));
  }
};

const clickButton = async (name: string) => {
  const button = [...container.querySelectorAll('button')].find(
    ({ textContent }) => textContent === name,
  );
  if (!button) throw new Error(`버튼 없음: ${name}`);
  await act(async () => button.click());
};

/** 편집 화면을 그리고 "미리보기"를 눌러, 새 탭으로 넘긴 값을 돌려준다 */
const openPreview = async (props: ComponentProps<typeof CmsPostEditor>) => {
  await renderEditor(props);
  await clickButton('미리보기');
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
  vi.clearAllMocks();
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

describe('CmsPostEditor 저장 버튼', () => {
  it('새 글의 "등록"은 바로 게시한다', async () => {
    vi.mocked(createCmsPost).mockResolvedValue(NEWS);
    await renderEditor({ type: 'NEWS' });
    const title = container.querySelector<HTMLInputElement>('input[name="title"]')!;
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
        title,
        '제목',
      );
      title.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await clickButton('본문 입력');
    await clickButton('등록');

    expect(vi.mocked(createCmsPost).mock.calls[0]?.[0]).toMatchObject({
      title: '제목',
      action: 'PUBLISH',
    });
  });

  it('임시저장 글의 "저장"은 내용만 저장하고 게시하지 않는다', async () => {
    vi.mocked(updateCmsPost).mockResolvedValue(NEWS);
    await renderEditor({ type: 'NEWS', post: { ...NEWS, status: 'DRAFT' } });
    await clickButton('저장');

    expect(updateCmsPost).toHaveBeenCalledTimes(1);
    expect(publishCmsPost).not.toHaveBeenCalled();
  });

  it('맨 아래에 저장, 취소 순서로 두고 취소는 같은 유형의 목록으로 간다', async () => {
    await renderEditor({ type: 'NEWS', post: NEWS });
    const controls = [...container.querySelectorAll('button, a')].slice(-2);

    expect(controls.map(({ textContent }) => textContent)).toEqual(['저장', '취소']);
    expect(controls[1]?.getAttribute('href')).toBe('/cms/posts?type=NEWS');
  });
});

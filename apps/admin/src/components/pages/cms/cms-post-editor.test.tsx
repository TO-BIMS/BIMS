import type { RichTextEditorProps } from '@repo/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { createCmsPost, getCmsPost, publishCmsPost, updateCmsPost } from '@/api/cms';
import { getCohorts } from '@/api/cohorts';
import { requestAdminUpload, uploadToPresignedUrl } from '@/api/uploads';
import { CMS_PREVIEW_STORAGE_KEY } from '@/lib/constants';
import { cmsPostKeys } from '@/lib/query/query-key';
import type { AdminCmsPostDetail } from '@/lib/schema/cms';
import type { AdminCohortListItem } from '@/lib/schema/cohorts';

import { CmsPostEditView } from './cms-post-edit-view';
import { CmsPostEditor } from './cms-post-editor';

vi.mock('@/api/cms', () => ({
  createCmsPost: vi.fn(),
  getCmsPost: vi.fn(),
  publishCmsPost: vi.fn(),
  updateCmsPost: vi.fn(),
  hideCmsPost: vi.fn(),
  deleteCmsPost: vi.fn(),
}));
vi.mock('@/api/uploads', () => ({ requestAdminUpload: vi.fn(), uploadToPresignedUrl: vi.fn() }));
vi.mock('@/lib/utils/image', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/utils/image')>()),
  validateAdminImage: async () => null,
}));
// 본문 에디터 대신 본문을 채우는 버튼, 이미지를 넣는 버튼과 지금 본문을 보여 주는 칸을 쓴다
vi.mock('@repo/ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@repo/ui')>()),
  RichTextEditor: ({ value, onChange, onPickImage }: RichTextEditorProps) => (
    <>
      <button type="button" onClick={() => onChange('<p>본문</p>')}>
        본문 입력
      </button>
      <button
        type="button"
        onClick={async () => {
          const src = await onPickImage!(new File(['b'], 'body.png', { type: 'image/png' }));
          if (src) onChange(`${value}<img src="${src}">`);
        }}
      >
        본문 이미지
      </button>
      <output>{value}</output>
    </>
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

const titleInput = () => container.querySelector<HTMLInputElement>('input[name="title"]')!;
const typeTitle = (value: string) =>
  act(async () => {
    // React가 입력을 알아채도록 원래 setter로 넣는다
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
      titleInput(),
      value,
    );
    titleInput().dispatchEvent(new Event('input', { bubbles: true }));
  });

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
    await typeTitle('제목');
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

// 저장한 뒤에도 같은 화면에 남으므로, 캐시와 폼이 서버 값과 어긋나지 않는지 수정 화면 전체로 본다
describe('CmsPostEditor 저장 뒤 폼', () => {
  const FILES = 'https://files.test';
  const DRAFT: AdminCmsPostDetail = { ...NEWS, status: 'DRAFT' };
  let queryClient: QueryClient;

  const renderEditView = async () => {
    queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
    queryClient.setQueryData(cmsPostKeys.detail(DRAFT.id), DRAFT);
    await act(async () =>
      root.render(
        <QueryClientProvider client={queryClient}>
          <CmsPostEditView postId={DRAFT.id} />
        </QueryClientProvider>,
      ),
    );
  };
  const body = () => container.querySelector('output')!.textContent;
  const findButton = (name: string) =>
    [...container.querySelectorAll('button')].find(({ textContent }) => textContent === name);
  // TanStack Query는 상태를 다음 타이머에 알린다. 가짜 응답이 바로 끝나므로 화면에 반영될 때까지 기다린다
  const settle = () => act(async () => new Promise((resolve) => setTimeout(resolve, 20)));
  const save = async (name = '저장') => {
    await clickButton(name);
    await settle();
    expect(findButton('저장')!.disabled).toBe(false);
  };
  const pickThumbnail = () =>
    act(async () => {
      const input = container.querySelector<HTMLInputElement>('input[name="thumbnailFile"]')!;
      const file = new File(['t'], 'thumb.png', { type: 'image/png' });
      Object.defineProperty(input, 'files', { value: [file], configurable: true });
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });

  beforeEach(() => {
    vi.stubGlobal(
      'URL',
      Object.assign(URL, { createObjectURL: () => 'blob:1', revokeObjectURL() {} }),
    );
    let count = 0;
    vi.mocked(requestAdminUpload).mockImplementation(async () => {
      count += 1;
      const key = `temp/${count}.png`;
      return { uploadUrl: 'https://upload.test', key, publicUrl: `${FILES}/${key}` };
    });
    // 서버처럼 temp/ 파일을 정식 경로로 옮긴 글을 돌려준다
    vi.mocked(updateCmsPost).mockImplementation(async (_id, request) => ({
      ...DRAFT,
      title: request.title ?? DRAFT.title,
      contentHtml: (request.contentHtml ?? '').replaceAll('/temp/', '/cms/'),
      imageKeys: (request.imageKeys ?? []).map((key) => key.replace('temp/', 'cms/')),
      thumbnailKey: request.thumbnailKey?.replace('temp/', 'cms/') ?? null,
    }));
  });

  it('새 본문 이미지를 넣고 두 번 저장하면 두 번째에는 정식 경로를 보낸다', async () => {
    await renderEditView();
    await clickButton('본문 이미지');
    await vi.waitFor(() => expect(body()).toContain('/temp/1.png'));
    await save();
    expect(body()).toContain(`${FILES}/cms/1.png`);
    await save();

    expect(vi.mocked(updateCmsPost).mock.calls[1]?.[1]).toMatchObject({
      contentHtml: `<p>본문</p><img src="${FILES}/cms/1.png">`,
      imageKeys: ['cms/1.png'],
    });
  });

  it('썸네일을 바꾸고 두 번 저장해도 한 번만 올린다', async () => {
    await renderEditView();
    await pickThumbnail();
    await save();
    await save();

    expect(uploadToPresignedUrl).toHaveBeenCalledTimes(1);
    expect(vi.mocked(updateCmsPost).mock.calls[1]?.[1]).toMatchObject({
      thumbnailKey: 'cms/1.png',
    });
  });

  it('저장은 되고 게시만 실패하면, 다시 눌러 정식 경로로 저장하고 게시한다', async () => {
    vi.mocked(publishCmsPost).mockRejectedValueOnce(new Error('게시 실패'));
    vi.mocked(publishCmsPost).mockResolvedValueOnce({ ...DRAFT, status: 'PUBLISHED' });
    await renderEditView();
    await clickButton('본문 이미지');
    await vi.waitFor(() => expect(body()).toContain('/temp/1.png'));
    await save('게시');
    await vi.waitFor(() => expect(container.textContent).toContain('게시 실패'));
    await save('게시');

    await vi.waitFor(() => expect(publishCmsPost).toHaveBeenCalledTimes(2));
    expect(vi.mocked(updateCmsPost).mock.calls[1]?.[1]).toMatchObject({ imageKeys: ['cms/1.png'] });
  });

  it('새 글을 받으면 고치지 않은 칸만 바꾸고 고치던 칸은 둔다', async () => {
    await renderEditView();
    await typeTitle('고치던 제목');
    await act(async () =>
      queryClient.setQueryData(cmsPostKeys.detail(DRAFT.id), {
        ...DRAFT,
        title: '다른 관리자의 제목',
        contentHtml: '<p>다른 관리자의 본문</p>',
      }),
    );

    await vi.waitFor(() => expect(body()).toBe('<p>다른 관리자의 본문</p>'));
    expect(titleInput().value).toBe('고치던 제목');
  });

  it('본문 이미지를 올리는 동안에는 저장할 수 없다', async () => {
    let finishUpload = () => {};
    vi.mocked(uploadToPresignedUrl).mockReturnValueOnce(
      new Promise<void>((resolve) => {
        finishUpload = resolve;
      }),
    );
    await renderEditView();
    await clickButton('본문 이미지');
    await vi.waitFor(() => expect(findButton('이미지 올리는 중…')?.disabled).toBe(true));
    await act(async () => finishUpload());
    await vi.waitFor(() => expect(findButton('저장')?.disabled).toBe(false));
  });

  it('저장하는 동안에는 입력을 막아, 저장 뒤 새 값으로 바뀔 때 사라지지 않게 한다', async () => {
    let finishSave = (_post: AdminCmsPostDetail) => {};
    vi.mocked(updateCmsPost).mockReturnValueOnce(
      new Promise((resolve) => {
        finishSave = resolve;
      }),
    );
    await renderEditView();
    await clickButton('저장');
    await vi.waitFor(() => expect(titleInput().closest('[inert]')).not.toBeNull());
    await act(async () => finishSave(DRAFT));
    await vi.waitFor(() => expect(titleInput().closest('[inert]')).toBeNull());
  });

  it('등록에 성공한 뒤 화면이 바뀌기 전에 다시 눌러도 한 번만 보낸다', async () => {
    vi.mocked(createCmsPost).mockResolvedValue(NEWS);
    await renderEditor({ type: 'NEWS' });
    await typeTitle('제목');
    await clickButton('본문 입력');
    await clickButton('등록');
    await settle();
    await clickButton('등록');

    expect(createCmsPost).toHaveBeenCalledTimes(1);
  });
});

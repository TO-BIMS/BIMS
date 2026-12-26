import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { updateCmsPost } from '@/api/cms';
import { requestAdminUpload } from '@/api/uploads';
import { cmsPostKeys } from '@/lib/query/query-key';
import type { AdminCmsPostDetail } from '@/lib/schema/cms';

import { CmsPostEditView } from './cms-post-edit-view';

vi.mock('@/api/cms', () => ({
  createCmsPost: vi.fn(),
  getCmsPost: vi.fn(),
  publishCmsPost: vi.fn(),
  updateCmsPost: vi.fn(),
  hideCmsPost: vi.fn(),
  deleteCmsPost: vi.fn(),
}));
vi.mock('@/api/uploads', () => ({ requestAdminUpload: vi.fn(), uploadToPresignedUrl: vi.fn() }));
vi.mock('@/api/cohorts', () => ({ getCohorts: async () => [] }));
vi.mock('@/lib/utils/image', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/utils/image')>()),
  validateAdminImage: async () => null,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));

const DRAFT: AdminCmsPostDetail = {
  id: 'post-1',
  type: 'NEWS',
  title: '소식',
  status: 'DRAFT',
  thumbnailUrl: null,
  publishedAt: null,
  updatedAt: '2026-12-11T01:00:00.000Z',
  author: { id: 'admin-1', name: '이수진' },
  cohortBadge: null,
  contentHtml: '<p>본문</p>',
  imageKeys: [],
  thumbnailKey: null,
  cohortId: null,
  hiddenAt: null,
  isNew: true,
};

type EditorElement = HTMLElement & {
  editor: {
    commands: {
      undo: () => boolean;
      redo: () => boolean;
      insertContentAt: (position: number, text: string) => boolean;
      setContent: (html: string, options: { emitUpdate: boolean }) => boolean;
    };
  };
};

let container: HTMLDivElement;
let root: Root;

const editorElement = () => container.querySelector<EditorElement>('.ProseMirror')!;
const body = () => editorElement().innerHTML;
const run = (command: (commands: EditorElement['editor']['commands']) => void) =>
  act(async () => command(editorElement().editor.commands));
const wait = (ms = 20) => act(async () => new Promise<void>((resolve) => setTimeout(resolve, ms)));
// 0.5초 안에 이어진 변경은 실행 취소 한 번으로 묶이므로 따로 기록되게 기다린다
const startNewUndoStep = () => wait(600);
const save = async () => {
  const button = [...container.querySelectorAll('button')].find(
    ({ textContent }) => textContent === '저장',
  )!;
  await act(async () => button.click());
  await wait();
};
const addImage = async () => {
  await act(async () => {
    const input = container.querySelector<HTMLInputElement>('input[type="file"]:not([name])')!;
    const file = new File(['b'], 'body.png', { type: 'image/png' });
    Object.defineProperty(input, 'files', { value: [file], configurable: true });
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await vi.waitFor(() => expect(body()).toContain('/temp/1.png'));
  await startNewUndoStep();
};

beforeAll(() => {
  // jsdom에 없는 함수. 에디터가 포커스할 때 커서 위치를 재려고 부른다
  Range.prototype.getClientRects = () => [new DOMRect(0, 0, 1, 1)] as unknown as DOMRectList;
});
beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.mocked(requestAdminUpload).mockResolvedValue({
    uploadUrl: 'https://upload.test',
    key: 'temp/1.png',
    publicUrl: 'https://files.test/temp/1.png',
  });
  // 서버처럼 temp/ 파일을 정식 경로로 옮긴 글을 돌려준다
  vi.mocked(updateCmsPost).mockImplementation(async (_id, request) => ({
    ...DRAFT,
    contentHtml: (request.contentHtml ?? '').replaceAll('/temp/', '/cms/'),
    imageKeys: (request.imageKeys ?? []).map((key) => key.replace('temp/', 'cms/')),
  }));
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  queryClient.setQueryData(cmsPostKeys.detail(DRAFT.id), DRAFT);
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
  await act(async () =>
    root.render(
      <QueryClientProvider client={queryClient}>
        <CmsPostEditView postId={DRAFT.id} />
      </QueryClientProvider>,
    ),
  );
  await wait();
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

// 저장하면 temp/ 파일은 정식 경로로 옮겨진다. 옛 주소가 돌아온 채 저장하면 이미지가 조용히 빠진다
describe('CmsPostEditor 저장 뒤 실행 취소', () => {
  it('이미지를 넣고 저장하면 실행 취소·다시 실행을 해도 정식 주소로 남고, 다시 저장할 수 있다', async () => {
    await addImage();
    await save();
    expect(body()).toContain('/cms/1.png');

    await run((commands) => commands.undo());
    expect(body()).toContain('/cms/1.png');
    await run((commands) => commands.redo());
    expect(body()).toContain('/cms/1.png');

    await save();
    expect(vi.mocked(updateCmsPost).mock.calls[1]?.[1]).toMatchObject({
      contentHtml: expect.stringContaining('/cms/1.png'),
      imageKeys: ['cms/1.png'],
    });
  });

  it('이미지를 넣었다가 지우고 저장하면 실행 취소를 해도 temp/ 주소가 되살아나지 않는다', async () => {
    await addImage();
    await run((commands) => commands.setContent('<p>본문</p>', { emitUpdate: true }));
    await save();

    await run((commands) => commands.undo());
    expect(body()).not.toContain('temp/');
  });

  it('저장한 뒤 새로 쓴 내용은 되돌릴 수 있다', async () => {
    await save();
    await run((commands) => commands.insertContentAt(1, '새로 쓴 '));
    expect(body()).toContain('새로 쓴 본문');

    await run((commands) => commands.undo());
    expect(body()).toContain('<p>본문</p>');
  });

  it('저장에 실패하면 쓴 내용과 실행 취소 기록이 남는다', async () => {
    vi.mocked(updateCmsPost).mockRejectedValueOnce(new Error('저장 실패'));
    await run((commands) => commands.insertContentAt(1, '새로 쓴 '));
    await save();
    expect(container.textContent).toContain('저장 실패');
    expect(body()).toContain('새로 쓴 본문');

    await run((commands) => commands.undo());
    expect(body()).toContain('<p>본문</p>');
  });
});

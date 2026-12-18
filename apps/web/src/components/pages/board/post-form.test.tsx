import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { PostForm } from './post-form';

// 본문 에디터를 벗어날 때만 검증하고, 툴바로 포커스가 옮겨 갈 때는 검증하지 않는지 확인한다(2026-12-18 PM 결정)
vi.mock('@/hooks/form', () => ({ useUnsavedChanges: () => () => true }));
vi.mock('@/hooks/uploads', () => ({
  useUploadBoardImage: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

const CONTENT_ERROR = '본문을 입력해 주세요.';

let container: HTMLDivElement;
let root: Root;

const editorContent = () => container.querySelector<HTMLElement>('[aria-label="본문"]')!;
// 툴바는 에디터 테두리 div의 첫 자식이다
const toolbar = () => editorContent().closest('.rounded-md')!.firstElementChild!;

const blurEditorTo = async (next: Element) => {
  await act(async () => {
    editorContent().dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: next }),
    );
  });
};

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(async () => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await act(async () =>
    root.render(
      <PostForm submitLabel="등록" isSubmitting={false} onSubmit={vi.fn()} onCancel={vi.fn()} />,
    ),
  );
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('PostForm 본문 onBlur 검증', () => {
  it('본문을 비운 채 에디터 밖으로 나가면 오류가 보인다', async () => {
    await blurEditorTo(document.body);
    expect(container.textContent).toContain(CONTENT_ERROR);
  });

  it('툴바 버튼·선택 상자로 포커스가 옮겨 갈 때는 오류가 보이지 않는다', async () => {
    await blurEditorTo(toolbar().querySelector('button')!);
    await blurEditorTo(toolbar().querySelector('select')!);
    expect(container.textContent).not.toContain(CONTENT_ERROR);
  });
});

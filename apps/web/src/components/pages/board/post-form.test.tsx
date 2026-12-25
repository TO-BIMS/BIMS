import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { PostForm } from './post-form';

vi.mock('@/hooks/form', () => ({ useUnsavedChanges: () => () => true }));
vi.mock('@/hooks/uploads', () => ({
  useUploadMemberImage: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

let container: HTMLDivElement;
let root: Root;

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

// 본문 에디터를 벗어날 때만 검증하고, 툴바로 포커스가 옮겨 갈 때는 검증하지 않는지 확인한다(2026-12-18 PM 결정)
describe('PostForm 본문 onBlur 검증', () => {
  const CONTENT_ERROR = '본문을 입력해 주세요.';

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

  beforeEach(async () => {
    await act(async () =>
      root.render(
        <PostForm submitLabel="등록" isSubmitting={false} onSubmit={vi.fn()} onCancel={vi.fn()} />,
      ),
    );
  });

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

// 한도(2,000자)를 넘는 기존 글을 수정하려고 열어도 본문이 잘리지 않는지 확인한다.
// 에디터의 CharacterCount autoTrim을 켜면 앞부분이 지워지므로 그 설정을 지킨다
describe('PostForm 본문 한도', () => {
  it('2,000자를 넘는 기존 본문도 그대로 열리고 글자 수가 넘었다고 보인다', async () => {
    const longText = '가'.repeat(2_500);

    await act(async () => {
      root.render(
        <PostForm
          values={{ title: '긴 글', contentHtml: `<p>${longText}</p>` }}
          submitLabel="수정하기"
          isSubmitting={false}
          onSubmit={vi.fn()}
          onCancel={vi.fn()}
        />,
      );
    });

    // 에디터는 마운트 뒤에 만들어진다(immediatelyRender: false)
    await vi.waitFor(() => {
      expect(container.querySelector('.ProseMirror')).not.toBeNull();
    });
    // autoTrim은 첫 변경 때 잘라 내므로, 사용자가 본문을 누른 것처럼 포커스로 변경을 하나 만든다
    act(() => {
      container.querySelector('.ProseMirror')?.dispatchEvent(new FocusEvent('focus'));
    });

    await vi.waitFor(() => {
      expect(container.querySelector('.ProseMirror')?.textContent).toBe(longText);
      expect(container.textContent).toContain('2,500 / 2,000');
    });
  });
});

it('글쓰기: 저장 상태가 바뀌어 다시 그려도 쓰던 제목이 남는다', async () => {
  const draw = (isSubmitting: boolean) =>
    act(async () =>
      root.render(
        <PostForm
          submitLabel="등록"
          isSubmitting={isSubmitting}
          onSubmit={vi.fn()}
          onCancel={vi.fn()}
        />,
      ),
    );
  await draw(false);
  const title = container.querySelector<HTMLInputElement>('[name="title"]')!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
      title,
      '쓰던 글',
    );
    title.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await draw(true);
  await draw(false);
  expect(title.value).toBe('쓰던 글');
});

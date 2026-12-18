import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { PostForm } from './post-form';

// 한도(2,000자)를 넘는 기존 글을 수정하려고 열어도 본문이 잘리지 않는지 확인한다.
// 에디터의 CharacterCount autoTrim을 켜면 앞부분이 지워지므로 그 설정을 지킨다(코드리뷰 3번)
vi.mock('@/hooks/form', () => ({ useUnsavedChanges: () => () => true }));
vi.mock('@/hooks/uploads', () => ({
  useUploadBoardImage: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('PostForm 본문 한도', () => {
  it('2,000자를 넘는 기존 본문도 그대로 열리고 글자 수가 넘었다고 보인다', async () => {
    const longText = '가'.repeat(2_500);

    await act(async () => {
      root.render(
        <PostForm
          defaultValues={{ title: '긴 글', contentHtml: `<p>${longText}</p>` }}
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

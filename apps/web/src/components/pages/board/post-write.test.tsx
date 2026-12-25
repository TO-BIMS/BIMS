import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

import { createPost } from '@/api/board';

import { PostWrite } from './post-write';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/api/board', () => ({ createPost: vi.fn() }));
// 폼 입력은 post-form.test.tsx가 본다. 여기서는 버튼이 막히는지만 확인한다
vi.mock('./post-form', () => ({
  PostForm: ({
    isSubmitting,
    onSubmit,
  }: {
    isSubmitting: boolean;
    onSubmit: (r: object) => void;
  }) => (
    <button type="button" disabled={isSubmitting} onClick={() => onSubmit({})}>
      등록하기
    </button>
  ),
}));

it('등록에 성공한 뒤 화면이 바뀌기 전에 다시 눌러도 한 번만 보낸다', async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.mocked(createPost).mockResolvedValue({ id: 'post-1' } as never);
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <PostWrite />
      </QueryClientProvider>,
    ),
  );
  const button = container.querySelector('button')!;
  await act(async () => button.click());
  // 가짜 응답이 바로 끝나므로 성공 상태가 화면에 반영될 때까지 기다린다
  await act(async () => new Promise((resolve) => setTimeout(resolve, 20)));
  expect(push).toHaveBeenCalledWith('/board/post-1');
  await act(async () => button.click());

  expect(createPost).toHaveBeenCalledTimes(1);
  await act(async () => root.unmount());
  container.remove();
});

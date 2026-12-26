import { useMutation, useQuery } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ApiError } from '@/api/core';

import { QueryProvider } from './query-provider';

const assign = vi.fn();
const queryFn = vi.fn();
let refetch: () => Promise<unknown>;
let root: Root;

const Screen = () => {
  const query = useQuery({ queryKey: ['test'], queryFn });
  refetch = query.refetch;
  return null;
};

const renderScreen = () =>
  act(async () =>
    root.render(
      <QueryProvider>
        <Screen />
      </QueryProvider>,
    ),
  );

const apiError = (status: number) => new ApiError(status, { code: 'X', message: 'x' });

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  assign.mockReset();
  queryFn.mockReset();
  vi.stubGlobal('location', { assign });
  root = createRoot(document.createElement('div'));
});
afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllGlobals();
});

describe('QueryProvider 만료 세션 (03번)', () => {
  it('첫 조회가 401이면 로그인 화면으로 보낸다', async () => {
    queryFn.mockRejectedValue(apiError(401));
    await renderScreen();
    await vi.waitFor(() => expect(assign).toHaveBeenCalledWith('/login'));
  });

  it('권한 없음(403)은 보내지 않는다', async () => {
    queryFn.mockRejectedValue(apiError(403));
    await renderScreen();
    await vi.waitFor(() => expect(queryFn).toHaveBeenCalled());
    expect(assign).not.toHaveBeenCalled();
  });

  it('이미 보고 있던 화면의 재조회가 401이면 보내지 않는다', async () => {
    queryFn.mockResolvedValueOnce('data').mockRejectedValue(apiError(401));
    await renderScreen();
    await vi.waitFor(() => expect(queryFn).toHaveBeenCalledTimes(1));
    await act(async () => {
      await refetch();
    });
    expect(queryFn).toHaveBeenCalledTimes(2);
    expect(assign).not.toHaveBeenCalled();
  });
});

it('요청이 시작되면 다음 클릭 전에 버튼을 막는다', async () => {
  const container = document.createElement('div');
  root = createRoot(container);
  const DeleteButton = () => {
    const { mutate, isPending } = useMutation({ mutationFn: () => new Promise<never>(() => {}) });
    return <button onClick={() => mutate()} disabled={isPending} />;
  };
  act(() =>
    root.render(
      <QueryProvider>
        <DeleteButton />
      </QueryProvider>,
    ),
  );
  const button = container.querySelector('button')!;

  await act(async () => button.click());
  // 기다리지 않고 바로 본다. 알림이 setTimeout으로 밀리면 아직 눌리는 상태다
  expect(button.disabled).toBe(true);
});

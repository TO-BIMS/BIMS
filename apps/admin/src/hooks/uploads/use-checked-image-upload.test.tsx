import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { requestAdminUpload, uploadToPresignedUrl } from '@/api/uploads';
import { ADMIN_IMAGE_TYPE_MESSAGE, ADMIN_IMAGE_UPLOAD_MESSAGE } from '@/lib/constants';
import { validateAdminImage } from '@/lib/utils/image';

import { useCheckedImageUpload } from './use-checked-image-upload';

vi.mock('@/api/uploads', () => ({ requestAdminUpload: vi.fn(), uploadToPresignedUrl: vi.fn() }));
vi.mock('@/lib/utils/image', () => ({ validateAdminImage: vi.fn() }));

const FILE = new File(['a'], 'banner.png', { type: 'image/png' });
const KEY = 'temp/banner/a.png';
const PUBLIC_URL = 'https://files.test/temp/banner/a.png';

let root: Root;
let hook: ReturnType<typeof useCheckedImageUpload>;
const onError = vi.fn();

const HookHost = () => {
  hook = useCheckedImageUpload('BANNER');
  return null;
};

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.mocked(validateAdminImage).mockResolvedValue(null);
  vi.mocked(requestAdminUpload).mockResolvedValue({
    uploadUrl: 'https://upload.test',
    key: KEY,
    publicUrl: PUBLIC_URL,
  });
  vi.mocked(uploadToPresignedUrl).mockResolvedValue(undefined);
  root = createRoot(document.createElement('div'));
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <HookHost />
      </QueryClientProvider>,
    ),
  );
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

describe('useCheckedImageUpload', () => {
  it('검사에 실패하면 올리지 않고 검사 문구를 넘긴다', async () => {
    vi.mocked(validateAdminImage).mockResolvedValue(ADMIN_IMAGE_TYPE_MESSAGE);

    const result = await act(() => hook.upload(FILE, onError));

    expect(result).toBeUndefined();
    expect(onError).toHaveBeenCalledExactlyOnceWith(ADMIN_IMAGE_TYPE_MESSAGE);
    expect(requestAdminUpload).not.toHaveBeenCalled();
  });

  it('업로드에 실패하면 업로드 실패 문구를 넘긴다', async () => {
    vi.mocked(uploadToPresignedUrl).mockRejectedValue(new Error('network'));

    const result = await act(() => hook.upload(FILE, onError));

    expect(result).toBeUndefined();
    expect(onError).toHaveBeenCalledExactlyOnceWith(ADMIN_IMAGE_UPLOAD_MESSAGE);
  });

  it('성공하면 key와 publicUrl을 돌려주고, 올리는 동안 isPending이 true다', async () => {
    let finishUpload = () => {};
    vi.mocked(uploadToPresignedUrl).mockReturnValue(
      new Promise<void>((resolve) => {
        finishUpload = resolve;
      }),
    );

    let uploading: ReturnType<typeof hook.upload> | undefined;
    await act(async () => {
      uploading = hook.upload(FILE, onError);
      // TanStack Query는 상태를 setTimeout으로 모아 알린다
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(hook.isPending).toBe(true);

    await act(async () => {
      finishUpload();
      await uploading;
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(await uploading).toEqual({ key: KEY, publicUrl: PUBLIC_URL });
    expect(hook.isPending).toBe(false);
    expect(onError).not.toHaveBeenCalled();
  });
});

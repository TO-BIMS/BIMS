import { IMAGE_TOO_LARGE_MESSAGE } from '@repo/db/constants';

import {
  ADMIN_IMAGE_MAX_BYTES,
  ADMIN_IMAGE_SIZE_MESSAGE,
  ADMIN_IMAGE_TYPE_MESSAGE,
} from '@/lib/constants';

import { validateAdminImage } from './validate-admin-image';

const makeFile = (type: string, size = 100) => new File([new Uint8Array(size)], 'image', { type });

// jsdom에는 createImageBitmap이 없어서 그림 크기를 정해 준다
const stubBitmap = (width: number, height: number) =>
  vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({ width, height, close: vi.fn() }));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('validateAdminImage', () => {
  it('jpg·png·webp가 아니면 형식 문구를 돌려준다', async () => {
    stubBitmap(100, 100);
    expect(await validateAdminImage(makeFile('image/gif'))).toBe(ADMIN_IMAGE_TYPE_MESSAGE);
  });

  it('10MB는 통과하고 1바이트라도 넘으면 용량 문구를 돌려준다', async () => {
    stubBitmap(100, 100);
    expect(await validateAdminImage(makeFile('image/png', ADMIN_IMAGE_MAX_BYTES))).toBeNull();
    expect(await validateAdminImage(makeFile('image/png', ADMIN_IMAGE_MAX_BYTES + 1))).toBe(
      ADMIN_IMAGE_SIZE_MESSAGE,
    );
  });

  it('1920×1080은 통과하고 넘으면 크기 문구를 돌려준다', async () => {
    stubBitmap(1920, 1080);
    expect(await validateAdminImage(makeFile('image/webp'))).toBeNull();

    stubBitmap(1921, 1080);
    expect(await validateAdminImage(makeFile('image/webp'))).toBe(IMAGE_TOO_LARGE_MESSAGE);
  });

  it('그림으로 읽을 수 없는 파일은 형식 문구를 돌려준다', async () => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('broken')));
    expect(await validateAdminImage(makeFile('image/png'))).toBe(ADMIN_IMAGE_TYPE_MESSAGE);
  });
});

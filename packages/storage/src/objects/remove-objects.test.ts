import * as Sentry from '@sentry/nextjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { deleteObjects } from './delete-objects';
import { removeObjects } from './remove-objects';

vi.mock('@sentry/nextjs', () => ({ captureMessage: vi.fn() }));
vi.mock('./delete-objects', () => ({ deleteObjects: vi.fn() }));

beforeEach(() => vi.clearAllMocks());

describe('removeObjects', () => {
  it('키가 없으면 R2를 부르지 않는다', async () => {
    await removeObjects([]);
    expect(deleteObjects).not.toHaveBeenCalled();
  });

  it('실패하면 throw하지 않고 Sentry에 개수만 보고한다(키 없음)', async () => {
    vi.mocked(deleteObjects).mockResolvedValue({
      deleted: ['board/a.png'],
      failed: ['board/b.png'],
    });
    await expect(removeObjects(['board/a.png', 'board/b.png'])).resolves.toBeUndefined();
    expect(Sentry.captureMessage).toHaveBeenCalledWith('R2 이미지 삭제 실패', {
      level: 'warning',
      extra: { count: 1 },
    });
  });

  it('모두 지우면 보고하지 않는다', async () => {
    vi.mocked(deleteObjects).mockResolvedValue({ deleted: ['board/a.png'], failed: [] });
    await removeObjects(['board/a.png']);
    expect(Sentry.captureMessage).not.toHaveBeenCalled();
  });
});

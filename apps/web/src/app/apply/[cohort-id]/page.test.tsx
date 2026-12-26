import { ApiError } from '@repo/api';

import { getApplyForm } from '@/lib/server/applications';

import ApplyDonePage from './done/page';
import ApplyPage from './page';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/server/applications', () => ({ getApplyForm: vi.fn() }));
vi.mock('@/components/pages/apply', () => ({ ApplyContent: () => null, ApplyDone: () => null }));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));

const ID = '6751a1b2c3d4e5f6a7b8c9d0';

describe.each([
  ['/apply/[cohort-id]', ApplyPage],
  ['/apply/[cohort-id]/done', ApplyDonePage],
])('%s', (_path, Page) => {
  const open = (cohortId: string) =>
    Page({
      params: Promise.resolve({ 'cohort-id': cohortId }),
      searchParams: Promise.resolve({}),
    });

  beforeEach(() => {
    vi.mocked(getApplyForm).mockReset();
  });

  it('형식이 틀린 id는 조회하지 않고 404', async () => {
    await expect(open('fe')).rejects.toThrow('NOT_FOUND');
    expect(getApplyForm).not.toHaveBeenCalled();
  });

  it('없는 기수·비공개 과정은 404, DB 오류는 404로 숨기지 않는다', async () => {
    vi.mocked(getApplyForm).mockRejectedValue(new ApiError(404, 'NOT_FOUND', '없음'));
    await expect(open(ID)).rejects.toThrow('NOT_FOUND');

    vi.mocked(getApplyForm).mockRejectedValue(new Error('DB 오류'));
    await expect(open(ID)).rejects.toThrow('DB 오류');
  });
});

// @vitest-environment node
import { Banner } from '@repo/db';
import { dataResponse } from '@repo/db/schemas';
import { expect, it, vi } from 'vitest';
import { z } from 'zod';

import { GET } from '@/app/api/banners/route';
import { bannerSchema } from '@/lib/schema/cms';

vi.mock('server-only', () => ({}));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn(), captureMessage: vi.fn() }));
vi.mock('@/lib/storage', () => ({ publicUrl: (key: string) => `https://cdn-dev.bims.kr/${key}` }));
vi.mock('@repo/db', () => ({ connectDB: vi.fn(), Banner: { find: vi.fn() } }));

it('GET /api/banners: 활성 배너만 order 순, 관리자용 필드는 빠지고 모바일 이미지가 없으면 PC 이미지, 글자 색이 없으면 DARK를 준다', async () => {
  const banner = {
    _id: 'cccccccccccccccccccccccc',
    imageKey: 'cms/a.webp',
    alt: '대체 텍스트',
    subtitle: '소제목',
    title: '제목',
    description: '설명',
    order: 0,
    isActive: true,
  };
  const sort = vi.fn(() => ({
    lean: async () => [
      banner,
      { ...banner, mobileImageKey: 'cms/a-mobile.webp', textColor: 'LIGHT' },
    ],
  }));
  vi.mocked(Banner.find).mockReturnValue({ sort } as never);
  const response = await GET(new Request('http://localhost/api/banners'));
  expect(response.status).toBe(200);
  const { data } = dataResponse(z.array(bannerSchema.strict())).parse(await response.json());
  expect(data[0]).toMatchObject({
    imageUrl: 'https://cdn-dev.bims.kr/cms/a.webp',
    mobileImageUrl: 'https://cdn-dev.bims.kr/cms/a.webp',
    linkUrl: null,
    textColor: 'DARK',
  });
  expect(data[1]).toMatchObject({
    imageUrl: 'https://cdn-dev.bims.kr/cms/a.webp',
    mobileImageUrl: 'https://cdn-dev.bims.kr/cms/a-mobile.webp',
    textColor: 'LIGHT',
  });
  expect(Banner.find).toHaveBeenCalledWith({ isActive: true });
  expect(sort).toHaveBeenCalledWith({ order: 1, _id: 1 });
});

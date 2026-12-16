import { createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { bannerSchema } from '@/lib/schema/cms';
import { listBanners } from '@/lib/server/cms';

// GET /api/banners (09번): 공개. 활성 배너만, order 순
export const GET = createRouteHandler({
  response: dataResponse(z.array(bannerSchema)),
  handler: async () => ({ data: await listBanners() }),
});

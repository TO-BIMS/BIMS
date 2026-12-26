import { apiErrors, createRouteHandler } from '@repo/api';
import { okSchema } from '@repo/db/schemas';

import { runDemoReset } from '@/lib/server/demo-reset';

// Vercel 무료 요금제의 함수 실행 한도(초)
export const maxDuration = 300;

// GET /api/cron/demo-reset (17번): Vercel Cron만 부른다. 운영 배포에서만 실행된다
export const GET = createRouteHandler({
  response: okSchema,
  handler: async ({ request }) => {
    const secret = process.env.CRON_SECRET;
    if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
      throw apiErrors.unauthenticated();
    }
    if (process.env.VERCEL_ENV !== 'production') throw apiErrors.forbidden();
    await runDemoReset();
    return { ok: true as const };
  },
});

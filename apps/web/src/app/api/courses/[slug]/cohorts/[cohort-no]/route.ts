import { apiErrors, createRouteHandler } from '@repo/api';
import { dataResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { cohortPageSchema } from '@/lib/schema/courses';
import { getCohortPage } from '@/lib/server/courses';

// GET /api/courses/[slug]/cohorts/[cohortNo] (04번 web, 폴더 이름은 kebab-case): 공개. 기수 상세 템플릿 데이터
export const GET = createRouteHandler({
  params: z.object({ slug: z.string(), 'cohort-no': z.string() }),
  response: dataResponse(cohortPageSchema),
  handler: async ({ params }) => {
    // SPEC: 04 PM 결정(2026-12-17) 숫자가 아닌 기수 번호도 주소 문제이므로 400이 아니라 404
    if (!/^[1-9]\d*$/.test(params['cohort-no'])) throw apiErrors.notFound();
    return { data: await getCohortPage(params.slug, Number(params['cohort-no'])) };
  },
});

import { idSchema, publicUrlSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { cohortSummarySchema } from './cohort-summary-schema';

/** 04번 `CourseCard` (GET /api/courses: order 오름차순, 비공개 제외) */
export const courseCardSchema = z.object({
  /** 문의 폼의 관련 과정 선택(11번)에 쓴다 */
  id: idSchema,
  slug: z.string(),
  code: z.string(),
  name: z.string(),
  summary: z.string(),
  /** 과정 썸네일, 메인 카드 이미지 (2026-12-20 PM 결정) */
  thumbnailUrl: publicUrlSchema,
  /** 모집 중 > 모집 예정(모집 시작이 가장 이른) > 가장 최근 시작. 기수가 없으면 null */
  featuredCohort: cohortSummarySchema.nullable(),
});

export type CourseCard = z.infer<typeof courseCardSchema>;

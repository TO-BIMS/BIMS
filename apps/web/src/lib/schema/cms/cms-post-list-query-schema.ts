import { CMS_POST_TYPES } from '@repo/db/constants';
import { optionalQueryText } from '@repo/db/schemas';
import { z } from 'zod';

import { CMS_PAGE_SIZE } from '@/lib/constants';

// SPEC: 09 00번 PageQuery는 "사용자 목록은 limit을 받지 않는다"지만 09번이 limit(1~8)을 정해
// 00번 "기능 명세 우선"에 따라 09번대로 둔다(메인 홈 limit=4).
/** 09번 `CmsPostListQuery` */
export const cmsPostListQuerySchema = z.object({
  type: z.enum(CMS_POST_TYPES),
  page: z.coerce.number().int().min(1).default(1),
  /** 1~8, 기본 8(CMS_PAGE_SIZE). 메인 홈은 후기 limit=4(HOME_INTERVIEW_COUNT)·뉴스 limit=6(HOME_NEWS_COUNT) */
  limit: z.coerce.number().int().min(1).max(CMS_PAGE_SIZE).default(CMS_PAGE_SIZE),
  /** 제목 부분 일치 */
  q: optionalQueryText,
});

export type CmsPostListQuery = z.input<typeof cmsPostListQuerySchema>;

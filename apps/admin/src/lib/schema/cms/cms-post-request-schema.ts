import { CMS_POST_TYPES } from '@repo/db/constants';
import { idSchema, storageKeySchema } from '@repo/db/schemas';
import { countHtmlImages, getHtmlTextLength } from '@repo/utils';
import { z } from 'zod';

import { CMS_IMAGE_MAX } from '@/lib/constants';

const CMS_CONTENT_TEXT_MAX = 20_000;

/** 요청 필드만. 기수 규칙은 아래 refineCohortId로 따로 건다(zod 4는 refine 뒤 extend 불가) */
export const cmsPostFieldsSchema = z.object({
  type: z.enum(CMS_POST_TYPES),
  /** trim 1~100자 */
  title: z.string().trim().min(1).max(100),
  /** 텍스트 1~20,000자, <img> 5개 이하 */
  contentHtml: z.string().superRefine((html, ctx) => {
    const textLength = getHtmlTextLength(html);
    if (textLength < 1 || textLength > CMS_CONTENT_TEXT_MAX) {
      ctx.addIssue({ code: 'custom', message: '본문은 1~20,000자로 입력해 주세요.' });
    }
    if (countHtmlImages(html) > CMS_IMAGE_MAX) {
      ctx.addIssue({
        code: 'custom',
        message: `이미지는 ${CMS_IMAGE_MAX}장까지 넣을 수 있습니다.`,
      });
    }
  }),
  /** 0~5개 (CMS_IMAGE_MAX) */
  imageKeys: z.array(storageKeySchema).max(CMS_IMAGE_MAX),
  thumbnailKey: storageKeySchema.nullable(),
  /** INTERVIEW는 필수, NEWS는 null만 (2026-12-15). 없는 기수는 서버가 400 */
  cohortId: idSchema.nullable(),
});

export const refineCohortId = (
  post: { type: string; cohortId: string | null },
  ctx: z.RefinementCtx,
) => {
  if (post.type === 'INTERVIEW' && post.cohortId === null) {
    ctx.addIssue({ code: 'custom', path: ['cohortId'], message: '기수를 선택해 주세요.' });
  }
  if (post.type === 'NEWS' && post.cohortId !== null) {
    ctx.addIssue({
      code: 'custom',
      path: ['cohortId'],
      message: '뉴스에는 기수를 지정할 수 없습니다.',
    });
  }
};

/** 09번 `CmsPostRequest`. 서버가 sanitize + toStorageHtml */
export const cmsPostRequestSchema = cmsPostFieldsSchema.superRefine(refineCohortId);

export type CmsPostRequest = z.infer<typeof cmsPostRequestSchema>;

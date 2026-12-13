import { CMS_POST_TYPES } from '@repo/db/constants';
import { storageKeySchema } from '@repo/db/schemas';
import { getHtmlTextLength } from '@repo/utils';
import { z } from 'zod';

import { CMS_IMAGE_MAX } from '@/lib/constants';
import { countHtmlImages } from '@/lib/utils/html';

const CMS_CONTENT_TEXT_MAX = 20_000;

/** 09번 `CmsPostRequest`. 서버가 sanitize + toStorageHtml */
export const cmsPostRequestSchema = z.object({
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
});

export type CmsPostRequest = z.infer<typeof cmsPostRequestSchema>;

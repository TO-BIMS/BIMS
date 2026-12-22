import {
  BANNER_ALT_MAX_LENGTH,
  BANNER_DESCRIPTION_MAX_LENGTH,
  BANNER_SUBTITLE_MAX_LENGTH,
  BANNER_TEXT_COLORS,
  BANNER_TITLE_MAX_LENGTH,
} from '@repo/db/constants';
import { storageKeySchema } from '@repo/db/schemas';
import { z } from 'zod';

export const MOBILE_IMAGE_REQUIRED = '모바일 배경 이미지를 올려 주세요.';

/** 새 이미지 'temp/...', 기존 'cms/...' */
const requiredImage = (required: string) =>
  z.string(required).min(1, required).pipe(storageKeySchema);

/** 앞뒤 공백을 뺀 1~max자. 문구는 09번 "입력 오류 문구" */
const requiredText = (max: number, required: string, tooLong: string) =>
  z.string(required).trim().min(1, required).max(max, tooLong);

/** 09번 `BannerRequest` (POST /api/banners) */
export const bannerRequestSchema = z.object({
  imageKey: requiredImage('PC 배경 이미지를 올려 주세요.'),
  mobileImageKey: requiredImage(MOBILE_IMAGE_REQUIRED),
  textColor: z.enum(BANNER_TEXT_COLORS),
  alt: requiredText(
    BANNER_ALT_MAX_LENGTH,
    '대체 텍스트를 입력해 주세요.',
    `대체 텍스트는 ${BANNER_ALT_MAX_LENGTH}자 이내로 입력해 주세요.`,
  ),
  subtitle: requiredText(
    BANNER_SUBTITLE_MAX_LENGTH,
    '소제목을 입력해 주세요.',
    `소제목은 ${BANNER_SUBTITLE_MAX_LENGTH}자 이내로 입력해 주세요.`,
  ),
  title: requiredText(
    BANNER_TITLE_MAX_LENGTH,
    '제목을 입력해 주세요.',
    `제목은 ${BANNER_TITLE_MAX_LENGTH}자 이내로 입력해 주세요.`,
  ),
  description: requiredText(
    BANNER_DESCRIPTION_MAX_LENGTH,
    '설명을 입력해 주세요.',
    `설명은 ${BANNER_DESCRIPTION_MAX_LENGTH}자 이내로 입력해 주세요.`,
  ),
  /** 'https://...' 또는 '/'로 시작하는 사이트 안 경로, 500자 이하 */
  linkUrl: z
    .string()
    .max(500, '링크는 500자 이내로 입력해 주세요.')
    .regex(/^(https:\/\/\S+|\/\S*)$/, "링크는 'https://' 또는 '/'로 시작해야 합니다.")
    .nullable(),
  isActive: z.boolean(),
});

export type BannerRequest = z.infer<typeof bannerRequestSchema>;

import { z } from 'zod';

/**
 * 12번 `UploadPurpose`. 엔드포인트와 맞지 않는 purpose는 400.
 * PORTFOLIO: /api/uploads/application, BOARD·PROFILE: /api/uploads/member,
 * BANNER·INSTRUCTOR·CMS_BODY·CMS_THUMBNAIL·COURSE_THUMBNAIL: /api/uploads/admin
 */
export const uploadPurposeSchema = z.enum([
  'PORTFOLIO',
  'BOARD',
  'PROFILE',
  'BANNER',
  'INSTRUCTOR',
  'CMS_BODY',
  'CMS_THUMBNAIL',
  'COURSE_THUMBNAIL',
]);

export type UploadPurpose = z.infer<typeof uploadPurposeSchema>;

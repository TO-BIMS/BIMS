import { z } from 'zod';

import { uploadPurposeSchema } from './upload-purpose-schema';

/** 12번 `UploadRequest`. 형식·크기의 purpose별 허용 범위는 route에서 12번 표로 검사한다 */
export const uploadRequestSchema = z.object({
  purpose: uploadPurposeSchema,
  /** 원래 파일 이름, trim 후 1~200자 (확장자 검사에 쓴다) */
  fileName: z.string().trim().min(1).max(200),
  /** 브라우저 File.type */
  mime: z.string(),
  /** 바이트, 1 이상 정수 */
  size: z.int().min(1),
});

export type UploadRequest = z.infer<typeof uploadRequestSchema>;

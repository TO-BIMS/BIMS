import { z } from 'zod';

import { publicUrlSchema } from '../core/public-url-schema';
import { storageKeySchema } from '../core/storage-key-schema';

/** 12번 `UploadResponse` */
export const uploadResponseSchema = z.object({
  /** PUT presigned URL, 5분 만료. 요청 헤더 Content-Type = mime */
  uploadUrl: z.string(),
  /** 'temp/<uuid>.<ext>'. 저장 API에 이 값을 보낸다 */
  key: storageKeySchema,
  /** 공개 버킷이면 에디터·미리보기용 주소, PORTFOLIO는 null */
  publicUrl: publicUrlSchema.nullable(),
});

export type UploadResponse = z.infer<typeof uploadResponseSchema>;

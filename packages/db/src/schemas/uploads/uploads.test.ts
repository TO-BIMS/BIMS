import { describe, expect, it } from 'vitest';

import { uploadRequestSchema } from './upload-request-schema';
import { uploadResponseSchema } from './upload-response-schema';

describe('12번 업로드 발급', () => {
  const request = { purpose: 'BOARD', fileName: 'a.png', mime: 'image/png', size: 1 };

  it('UploadRequest: 정상값 통과, fileName은 trim 후 1~200자', () => {
    expect(uploadRequestSchema.safeParse(request).success).toBe(true);
    expect(uploadRequestSchema.parse({ ...request, fileName: '  a.png ' }).fileName).toBe('a.png');
    expect(uploadRequestSchema.safeParse({ ...request, fileName: '   ' }).success).toBe(false);
    expect(
      uploadRequestSchema.safeParse({ ...request, fileName: `${'a'.repeat(196)}.png` }).success,
    ).toBe(true);
    expect(
      uploadRequestSchema.safeParse({ ...request, fileName: `${'a'.repeat(197)}.png` }).success,
    ).toBe(false);
  });

  it('UploadRequest: size는 1 이상 정수, purpose는 7개 중 하나', () => {
    expect(uploadRequestSchema.safeParse({ ...request, size: 0 }).success).toBe(false);
    expect(uploadRequestSchema.safeParse({ ...request, size: 1.5 }).success).toBe(false);
    expect(uploadRequestSchema.safeParse({ ...request, purpose: 'AVATAR' }).success).toBe(false);
  });

  it('UploadResponse: PORTFOLIO는 publicUrl null', () => {
    expect(
      uploadResponseSchema.safeParse({
        uploadUrl: 'https://r2.example.com/put',
        key: 'temp/a.pdf',
        publicUrl: null,
      }).success,
    ).toBe(true);
    expect(
      uploadResponseSchema.safeParse({ uploadUrl: 'https://r2.example.com/put', key: 'temp/a.pdf' })
        .success,
    ).toBe(false);
  });
});

import { isoDateSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { banRequestSchema } from './ban-request-schema';

/** 밴 모달의 폼 값. 저장할 때 BanRequest로 바꾼다 */
export const banFormSchema = banRequestSchema
  .extend({
    period: z.enum(['UNLIMITED', 'DATE']),
    // 날짜 칸을 비우면 빈 문자열이다
    expiresAt: isoDateSchema.or(z.literal('')),
  })
  .refine(({ period, expiresAt }) => period === 'UNLIMITED' || expiresAt !== '', {
    path: ['expiresAt'],
    // SPEC: 10 PM 결정(2026-12-23) 날짜를 비워도 지난 날짜와 같은 문구를 쓴다
    error: '오늘 이후 날짜를 선택해 주세요.',
  });

export type BanFormValues = z.infer<typeof banFormSchema>;

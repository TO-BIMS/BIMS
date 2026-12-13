import { idSchema, isoDateSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { diffIsoDates } from '@/lib/utils/date';

import { reportExportFormatSchema } from './report-export-format-schema';
import { reportTypeSchema } from './report-type-schema';

/**
 * 14번 `ReportRequest` (POST /api/reports, 성공 응답은 파일).
 * 보고서별 허용 형식은 14번 "보고서 4종" 표 — route에서 400 UNSUPPORTED_FORMAT.
 */
export const reportRequestSchema = z
  .object({
    type: reportTypeSchema,
    cohortId: idSchema,
    from: isoDateSchema,
    /** from 이상, 최대 366일 */
    to: isoDateSchema,
    format: reportExportFormatSchema,
    /** 특이사항, trim 0~1000자 */
    note: z.string().trim().max(1000).optional(),
    /** ROSTER만, 기본 true */
    maskPhone: z.boolean().optional(),
  })
  .refine(
    (value) => {
      const days = diffIsoDates(value.from, value.to);
      return days >= 0 && days + 1 <= 366; // 시작일·종료일 포함 366일
    },
    { path: ['to'], message: '기간은 시작일부터 366일 이내여야 합니다.' },
  );

export type ReportRequest = z.infer<typeof reportRequestSchema>;

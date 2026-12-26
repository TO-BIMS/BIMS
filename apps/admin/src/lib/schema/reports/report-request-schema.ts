import { idSchema, isoDateSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { diffIsoDates } from '@/lib/utils/date';

import { reportExportFormatSchema } from './report-export-format-schema';
import { reportTypeSchema } from './report-type-schema';

const previewFields = z.object({
  type: reportTypeSchema,
  cohortId: idSchema,
  from: isoDateSchema,
  /** from 이상, 최대 366일 */
  to: isoDateSchema,
  /** 특이사항, trim 0~1000자 */
  note: z.string().trim().max(1000).optional(),
  /** ROSTER만, 기본 true */
  maskPhone: z.boolean().optional(),
});

export const isValidPeriod = (value: { from: string; to: string }) => {
  const days = diffIsoDates(value.from, value.to);
  return days >= 0 && days + 1 <= 366; // 시작일·종료일 포함 366일
};
export const PERIOD_MESSAGE = '기간은 시작일부터 366일 이내여야 합니다.';
const periodError = { path: ['to'], message: PERIOD_MESSAGE };

// SPEC: 14 월별 출결 현황은 한 달씩만 내보낸다 (2026-12-26 PM 결정, 긴 기간 PDF가 서버에 부담)
const isSingleMonth = (value: { type: string; from: string; to: string }) =>
  value.type !== 'MONTHLY_ATTENDANCE' || value.from.slice(0, 7) === value.to.slice(0, 7);
const monthError = { path: ['to'], message: '월별 출결 현황은 한 달씩 내보낼 수 있습니다.' };

/** 14번 `ReportPreviewRequest` (POST /api/reports/preview, 성공 응답은 PDF) */
export const reportPreviewRequestSchema = previewFields
  .refine(isValidPeriod, periodError)
  .refine(isSingleMonth, monthError);

/**
 * 14번 `ReportRequest` (POST /api/reports, 성공 응답은 파일).
 * 보고서별 허용 형식은 14번 "보고서 4종" 표 — route에서 400 UNSUPPORTED_FORMAT.
 */
export const reportRequestSchema = previewFields
  .extend({ format: reportExportFormatSchema })
  .refine(isValidPeriod, periodError)
  .refine(isSingleMonth, monthError);

export type ReportPreviewRequest = z.infer<typeof reportPreviewRequestSchema>;
export type ReportRequest = z.infer<typeof reportRequestSchema>;

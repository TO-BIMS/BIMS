import { idSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { reportExportFormatSchema } from './report-export-format-schema';
import { isValidPeriod, PERIOD_MESSAGE } from './report-request-schema';
import { reportTypeSchema } from './report-type-schema';

/** 보고서 출력 폼(ADM-19). 기간은 종류마다 다른 칸을 쓴다 */
export const reportFormSchema = z
  .object({
    type: reportTypeSchema,
    cohortId: idSchema.nullable(),
    /** 월별 출결 현황의 달 'YYYY-MM' */
    month: z.string().nullable(),
    /** 개인별 출석률, 하차·중도 이탈 현황의 기간 */
    from: z.string(),
    to: z.string(),
    format: reportExportFormatSchema,
    note: z.string().trim().max(1000),
    maskPhone: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (!value.cohortId) {
      ctx.addIssue({ code: 'custom', path: ['cohortId'], message: '기수를 선택해 주세요.' });
    }
    const usesDateRange = value.type === 'ATTENDANCE_RATE' || value.type === 'DROPOUTS';
    if (usesDateRange && !isValidPeriod(value)) {
      ctx.addIssue({ code: 'custom', path: ['to'], message: PERIOD_MESSAGE });
    }
  });

export type ReportFormValues = z.infer<typeof reportFormSchema>;

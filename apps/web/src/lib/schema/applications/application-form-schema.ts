import { PORTFOLIO_MAX_BYTES } from '@repo/db/constants';
import { agree } from '@repo/db/schemas';
import { z } from 'zod';

import { getPortfolioMime } from '@/lib/utils/applications';

import type { ApplyForm } from './apply-form-schema';
import { createApplicationRequestSchema } from './create-application-request-schema';

const essayRule = createApplicationRequestSchema.shape.essay;

// 비운 자소서는 보내지 않는다(빈 문자열을 보내면 400)
const optionalEssay = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined)
  .pipe(essayRule);

const portfolioFile = z
  .instanceof(File)
  .refine((file) => getPortfolioMime(file.name), 'pdf, docx 파일만 올릴 수 있습니다')
  .refine((file) => file.size <= PORTFOLIO_MAX_BYTES, '10MB 이하 파일만 올릴 수 있습니다')
  .nullable();

/** WEB-03 수강신청 폼. 모집 옵션에 따라 필수 칸이 다르다. File은 서버로 보내지 않는다 */
export const applicationFormSchema = (options: ApplyForm['options']) =>
  createApplicationRequestSchema.omit({ cohortId: true, portfolioKey: true }).extend({
    portfolio: portfolioFile.refine(
      (file) => file || options.portfolio !== 'REQUIRED',
      '포트폴리오 파일을 첨부해 주세요.',
    ),
    essay: options.essay === 'REQUIRED' ? essayRule.unwrap() : optionalEssay,
    agreeApplication: z.boolean().pipe(agree),
  });

export type ApplicationFormInput = z.input<ReturnType<typeof applicationFormSchema>>; // 검사 전
export type ApplicationFormValues = z.output<ReturnType<typeof applicationFormSchema>>; // 검사 후

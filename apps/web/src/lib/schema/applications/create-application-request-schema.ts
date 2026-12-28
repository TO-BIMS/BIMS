import { ESSAY_MAX_LENGTH } from '@repo/db/constants';
import {
  agree,
  emailCodeInput,
  emailInput,
  idSchema,
  personNameInput,
  storageKeySchema,
} from '@repo/db/schemas';
import { z } from 'zod';

/**
 * 05번 `CreateApplicationRequest` (POST /api/applications).
 * 기수 옵션이 OFF인데 portfolioKey·essay를 보내면 400 — 기수를 읽어야 하므로 route에서 검사한다.
 * emailConfirm은 화면 폼 스키마에만 있다.
 */
export const createApplicationRequestSchema = z.object({
  cohortId: idSchema,
  name: personNameInput,
  email: emailInput,
  /** 화면 PR에서 필수로 바꾼다. 그 전에도 없으면 서버가 400을 낸다 (13번) */
  emailCode: emailCodeInput.optional(),
  /** 비공개 버킷 'temp/...' (12번 PORTFOLIO 업로드) */
  portfolioKey: storageKeySchema.optional(),
  /** trim 1~1000자 */
  essay: z
    .string()
    .trim()
    .min(1, '자기소개서를 입력해 주세요.')
    .max(ESSAY_MAX_LENGTH, '자기소개서는 1,000자 이내로 입력해 주세요.')
    .optional(),
  agreeApplication: agree,
  realEmailConfirmed: z.literal(true),
  /** honeypot. 값 검사로 400을 내지 않는다(00번 "공개 POST 보호") */
  website: z.string().optional(),
});

export type CreateApplicationRequest = z.infer<typeof createApplicationRequestSchema>;

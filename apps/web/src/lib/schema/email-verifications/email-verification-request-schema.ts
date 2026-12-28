import { EMAIL_CODE_PURPOSES } from '@repo/db/constants';
import { emailInput } from '@repo/db/schemas';
import { z } from 'zod';

/** 13번 `EmailVerificationRequest` (POST /api/email-verifications). LINK는 서버가 신청 이메일로 보낸다 */
export const emailVerificationRequestSchema = z.discriminatedUnion('purpose', [
  z.object({ purpose: z.enum(EMAIL_CODE_PURPOSES).exclude(['LINK']), email: emailInput }),
  z.object({ purpose: z.literal('LINK'), inviteCode: z.string().min(1) }),
]);

export type EmailVerificationRequest = z.infer<typeof emailVerificationRequestSchema>;

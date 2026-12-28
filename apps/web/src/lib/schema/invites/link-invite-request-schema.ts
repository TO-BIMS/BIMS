import { STUDENT_GENDERS } from '@repo/db/constants';
import { agree, emailCodeInput, phoneInput } from '@repo/db/schemas';
import { z } from 'zod';

/** 06번 `LinkInviteRequest` (POST /api/invites/[code]/link). 전화번호·성별 입력은 여기서 한 번뿐 */
export const linkInviteRequestSchema = z.object({
  /** 숫자만 저장 */
  phone: phoneInput,
  gender: z.enum(STUDENT_GENDERS),
  agreeLink: agree,
  /** InviteInfo.needsEmailCode가 true면 필수. 서버가 확인한다 */
  emailCode: emailCodeInput.optional(),
});

export type LinkInviteRequest = z.infer<typeof linkInviteRequestSchema>;

import { createRouteHandler } from '@repo/api';
import { dataResponse, okSchema } from '@repo/db/schemas';
import { getClientIp } from '@repo/utils';

import { requireActiveMember } from '@/lib/auth';
import { checkRateLimit } from '@/lib/public-form';
import { emailVerificationRequestSchema } from '@/lib/schema/email-verifications';
import { sendEmailCode } from '@/lib/server/email-verifications';
import { findInviteEmail } from '@/lib/server/invites';

// POST /api/email-verifications (13번 "이메일 인증번호"): 공개, LINK만 활성 회원.
// 가입한 이메일인지, 신청 이메일이 무엇인지는 응답으로 알려 주지 않는다
export const POST = createRouteHandler({
  body: emailVerificationRequestSchema,
  response: dataResponse(okSchema),
  status: 201,
  handler: async ({ request, body }) => {
    await checkRateLimit(`EMAIL_CODE_${body.purpose}:${getClientIp(request.headers)}`);
    let email: string;
    if (body.purpose === 'LINK') {
      const session = await requireActiveMember(request.headers);
      email = await findInviteEmail(body.inviteCode, session.user.id);
    } else {
      email = body.email;
    }
    await sendEmailCode(body.purpose, email);
    return { data: { ok: true as const } };
  },
});

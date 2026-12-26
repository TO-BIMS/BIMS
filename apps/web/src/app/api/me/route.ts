import { createRouteHandler } from '@repo/api';
import { dataResponse, okSchema } from '@repo/db/schemas';

import { requireMember } from '@/lib/auth';
import { meSchema, updateMeRequestSchema, withdrawRequestSchema } from '@/lib/schema/me';
import { findMemberUser, toMe, updateMe, withdrawMember } from '@/lib/server/me';

// GET /api/me (10번): 회원. phone·gender 없음
export const GET = createRouteHandler({
  response: dataResponse(meSchema),
  handler: async ({ request }) => {
    const session = await requireMember(request.headers);
    return { data: await toMe(await findMemberUser(session.user.id)) };
  },
});

// PATCH /api/me (10번): 회원(밴 중에도 가능). 닉네임·프로필 이미지
export const PATCH = createRouteHandler({
  body: updateMeRequestSchema,
  response: dataResponse(meSchema),
  handler: async ({ request, body }) => {
    const session = await requireMember(request.headers);
    return { data: await updateMe(session.user.id, body) };
  },
});

// DELETE /api/me (10번): 회원 탈퇴. 비밀번호 재확인, 데모 계정 403
export const DELETE = createRouteHandler({
  body: withdrawRequestSchema,
  response: dataResponse(okSchema),
  handler: async ({ request, body }) => {
    const session = await requireMember(request.headers);
    return { data: await withdrawMember(session.user.id, body.password) };
  },
});

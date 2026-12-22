import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam, okSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { requireAdmin } from '@/lib/auth';
import { adminPostDetailSchema } from '@/lib/schema/board';
import { recordAudit } from '@/lib/server/audit';
import { deleteAdminPost, getAdminPostDetail } from '@/lib/server/board';

const params = z.object({ id: idParam });

// GET /api/board/posts/[id] (10번 admin): 숨김 포함 상세 + 댓글(숨김 포함, 삭제 제외)
export const GET = createRouteHandler({
  params,
  response: dataResponse(adminPostDetailSchema),
  handler: async ({ request, params }) => {
    await requireAdmin(request.headers, 'BOARD');
    return { data: await getAdminPostDetail(params.id) };
  },
});

// DELETE /api/board/posts/[id] (10번 admin): soft 삭제 + 이미지 삭제
export const DELETE = createRouteHandler({
  params,
  response: dataResponse(okSchema),
  handler: async ({ request, params }) => {
    const admin = await requireAdmin(request.headers, 'BOARD');
    const data = await deleteAdminPost(params.id);
    await recordAudit(admin, {
      action: 'BOARD',
      targetId: params.id,
      summary: '게시글 1건 삭제',
    });
    return { data };
  },
});

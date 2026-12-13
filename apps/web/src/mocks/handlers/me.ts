import { http, HttpResponse } from 'msw';

import { meSchema } from '@/lib/schema/me';
import { mockSession } from '@/mocks/data/me';
import { errorResponse } from '@/mocks/utils';

export const meHandlers = [
  // GET /api/me (10번). 비로그인 401
  http.get('/api/me', () => {
    if (!mockSession.me) return errorResponse(401, 'UNAUTHENTICATED', '로그인이 필요합니다.');
    return HttpResponse.json({ data: meSchema.parse(mockSession.me) });
  }),
];

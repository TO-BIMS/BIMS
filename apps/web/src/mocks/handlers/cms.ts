import { isNewCmsPost } from '@repo/db/constants';
import { idParam, pageResponse } from '@repo/db/schemas';
import { http, HttpResponse } from 'msw';

import { cmsPostCardSchema, cmsPostDetailSchema, cmsPostListQuerySchema } from '@/lib/schema/cms';
import { mockCmsPosts, type MockCmsPostRecord } from '@/mocks/data/cms';
import { errorResponse, validationError } from '@/mocks/utils';

const toDetail = (post: MockCmsPostRecord) => ({
  ...post,
  isNew: isNewCmsPost({ type: post.type, publishedAt: new Date(post.publishedAt) }),
});

export const cmsHandlers = [
  http.get('/api/cms-posts', ({ request }) => {
    const searchParams = new URL(request.url).searchParams;
    const query = cmsPostListQuerySchema.safeParse(Object.fromEntries(searchParams));
    if (!query.success) return validationError(query.error);

    const { type, page, limit, q } = query.data;
    // 09번: q는 제목 부분 일치(대소문자 무시)
    const keyword = q?.toLowerCase() ?? '';
    const published = mockCmsPosts
      .filter((post) => post.type === type && post.status === 'PUBLISHED')
      .filter((post) => post.title.toLowerCase().includes(keyword))
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    const start = (page - 1) * limit;

    // 스키마 parse가 카드에 없는 contentHtml·status를 걸러 준다
    return HttpResponse.json(
      pageResponse(cmsPostCardSchema).parse({
        data: published.slice(start, start + limit).map(toDetail),
        page: {
          page,
          limit,
          total: published.length,
          totalPages: Math.ceil(published.length / limit),
        },
      }),
    );
  }),

  http.get('/api/cms-posts/:id', ({ params }) => {
    const id = idParam.safeParse(params.id);
    if (!id.success) return validationError(id.error);

    const post = mockCmsPosts.find((item) => item.id === id.data);
    if (!post || post.status !== 'PUBLISHED') {
      return errorResponse(404, 'NOT_FOUND', '대상을 찾을 수 없습니다.');
    }
    return HttpResponse.json({ data: cmsPostDetailSchema.parse(toDetail(post)) });
  }),
];

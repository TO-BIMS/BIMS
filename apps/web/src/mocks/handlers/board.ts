import { idParam, okSchema } from '@repo/db/schemas';
import { http, HttpResponse } from 'msw';

import { POSTS_PER_PAGE } from '@/lib/constants';
import {
  boardCommentSchema,
  commentRequestSchema,
  createPostRequestSchema,
  postDetailSchema,
  postIdResponseSchema,
  postListItemSchema,
  postListQuerySchema,
  postPageSchema,
  updatePostRequestSchema,
  type BoardAuthor,
} from '@/lib/schema/board';
import { sanitizePostHtml } from '@/lib/utils/html';
import { getTotalPages, paginate } from '@/lib/utils/pagination';
import {
  boardDb,
  mockAuthors,
  WITHDRAWN_AUTHOR,
  type MockCommentRecord,
  type MockPostRecord,
} from '@/mocks/data/board';
import { MOCK_ME_ID, mockMes, mockSession } from '@/mocks/data/me';
import { mockObjects } from '@/mocks/data/uploads';
import {
  checkActiveMember,
  createMockId,
  errorResponse,
  toMockPublicUrl,
  validationError,
} from '@/mocks/utils';

// 10번 "API 스키마" 에러 문구
const notFound = () => errorResponse(404, 'NOT_FOUND', '삭제되었거나 존재하지 않는 글입니다.');
const forbidden = () => errorResponse(403, 'FORBIDDEN', '권한이 없습니다.');
const invalidId = () => errorResponse(400, 'VALIDATION_ERROR', '입력값을 확인해 주세요.');
const invalidUpload = () =>
  errorResponse(400, 'INVALID_UPLOAD', '파일 업로드가 만료되었습니다. 다시 올려 주세요.');

const isVisible = (record: { hidden: boolean; deleted: boolean }) =>
  !record.hidden && !record.deleted;

/** 10번 "기수 뱃지"·"작성자 표시": 탈퇴면 WITHDRAWN_AUTHOR, 나는 현재 Me 값(밴 중이면 badges []) */
const toAuthor = (authorId: string | null): BoardAuthor => {
  if (authorId === null) return WITHDRAWN_AUTHOR;
  if (authorId === MOCK_ME_ID) {
    const me = mockSession.me ?? mockMes.ACTIVE_ME;
    return { nickname: me.nickname, badges: me.badges, withdrawn: false, image: me.image };
  }
  return mockAuthors[authorId] ?? WITHDRAWN_AUTHOR;
};

const isMine = (authorId: string | null) =>
  mockSession.me !== null && authorId !== null && authorId === mockSession.me.id;

/** 숨김·삭제 댓글을 뺀 수 (10번 "댓글 수") */
const countComments = (postId: string) =>
  boardDb.comments.filter((comment) => comment.postId === postId && isVisible(comment)).length;

const findVisiblePost = (postId: string) =>
  boardDb.posts.find((post) => post.id === postId && isVisible(post));

const findVisibleComment = (commentId: string) =>
  boardDb.comments.find(
    (comment) => comment.id === commentId && isVisible(comment) && findVisiblePost(comment.postId),
  );

/** 00번 검색어 규칙: 제목 또는 작성자 닉네임 부분 일치(대소문자 무시). 탈퇴 작성자는 닉네임이 없어 제목으로만 찾힌다 */
const matchesQuery = (post: MockPostRecord, q: string | undefined) => {
  if (!q) return true;
  const keyword = q.toLowerCase();
  const nickname = toAuthor(post.authorId).nickname ?? '';
  return post.title.toLowerCase().includes(keyword) || nickname.toLowerCase().includes(keyword);
};

const toPostListItem = (post: MockPostRecord) =>
  postListItemSchema.parse({
    id: post.id,
    title: post.title,
    author: toAuthor(post.authorId),
    commentCount: countComments(post.id),
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  });

const toPostDetail = (post: MockPostRecord) =>
  postDetailSchema.parse({
    ...toPostListItem(post),
    contentHtml: post.contentHtml,
    imageKeys: post.imageKeys,
    isMine: isMine(post.authorId),
  });

const toBoardComment = (comment: MockCommentRecord) =>
  boardCommentSchema.parse({
    id: comment.id,
    content: comment.content,
    author: toAuthor(comment.authorId),
    isMine: isMine(comment.authorId),
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
  });

/**
 * 12번 "업로드 흐름" 5단계 흉내: temp/ 키는 저장소에 있어야 하고, board/<uuid>로 옮긴 뒤 본문 주소도 바꾼다.
 * 기존 board/ 키는 그 글에 이미 있던 것만 받는다. 실패하면 null.
 */
const promoteImages = (contentHtml: string, imageKeys: string[], existingKeys: string[]) => {
  let html = sanitizePostHtml(contentHtml);
  const keys: string[] = [];
  for (const key of imageKeys) {
    if (key.startsWith('board/') && existingKeys.includes(key)) {
      keys.push(key);
      continue;
    }
    const object = mockObjects.get(key);
    if (!key.startsWith('temp/') || !object) return null;
    const boardKey = `board/${crypto.randomUUID()}.${key.split('.').pop()}`;
    mockObjects.set(boardKey, object);
    mockObjects.delete(key);
    html = html.replaceAll(toMockPublicUrl(key), toMockPublicUrl(boardKey));
    keys.push(boardKey);
  }
  return { contentHtml: html, imageKeys: keys };
};

const deleteImages = (keys: string[]) => {
  for (const key of keys) mockObjects.delete(key);
};

export const boardHandlers = [
  http.get('/api/board/posts', ({ request }) => {
    const params = new URL(request.url).searchParams;
    const query = postListQuerySchema.safeParse({
      page: params.get('page') ?? undefined,
      q: params.get('q') ?? undefined,
    });
    if (!query.success) return validationError(query.error);

    const { page, q } = query.data;
    const posts = boardDb.posts
      .filter((post) => isVisible(post) && matchesQuery(post, q))
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    return HttpResponse.json(
      postPageSchema.parse({
        data: paginate(posts, page).map(toPostListItem),
        page: {
          page,
          limit: POSTS_PER_PAGE,
          total: posts.length,
          totalPages: getTotalPages(posts.length),
        },
      }),
    );
  }),

  http.get('/api/board/posts/:id', ({ params }) => {
    const id = idParam.safeParse(params.id);
    if (!id.success) return invalidId();
    const post = findVisiblePost(id.data);
    if (!post) return notFound();
    return HttpResponse.json({ data: toPostDetail(post) });
  }),

  http.get('/api/board/posts/:id/comments', ({ params }) => {
    const id = idParam.safeParse(params.id);
    if (!id.success) return invalidId();
    if (!findVisiblePost(id.data)) return notFound();
    const comments = boardDb.comments
      .filter((comment) => comment.postId === id.data && isVisible(comment))
      .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
    return HttpResponse.json({ data: comments.map(toBoardComment) });
  }),

  http.post('/api/board/posts', async ({ request }) => {
    const { me, response } = checkActiveMember();
    if (response) return response;
    const body = createPostRequestSchema.safeParse(await request.json());
    if (!body.success) return validationError(body.error);

    const images = promoteImages(body.data.contentHtml, body.data.imageKeys, []);
    if (!images) return invalidUpload();

    const now = new Date().toISOString();
    const post: MockPostRecord = {
      id: createMockId(),
      title: body.data.title,
      ...images,
      authorId: me.id,
      createdAt: now,
      updatedAt: now,
      hidden: false,
      deleted: false,
    };
    boardDb.posts.push(post);
    return HttpResponse.json(
      { data: postIdResponseSchema.parse({ id: post.id }) },
      { status: 201 },
    );
  }),

  http.patch('/api/board/posts/:id', async ({ params, request }) => {
    const { me, response } = checkActiveMember();
    if (response) return response;
    const id = idParam.safeParse(params.id);
    if (!id.success) return invalidId();
    const post = findVisiblePost(id.data);
    if (!post) return notFound();
    if (post.authorId !== me.id) return forbidden();
    const body = updatePostRequestSchema.safeParse(await request.json());
    if (!body.success) return validationError(body.error);

    const images = promoteImages(body.data.contentHtml, body.data.imageKeys, post.imageKeys);
    if (!images) return invalidUpload();
    // 수정으로 빠진 board/ 이미지는 지운다 (12번 "경로")
    deleteImages(post.imageKeys.filter((key) => !images.imageKeys.includes(key)));

    Object.assign(post, { title: body.data.title, ...images, updatedAt: new Date().toISOString() });
    return HttpResponse.json({ data: postIdResponseSchema.parse({ id: post.id }) });
  }),

  http.delete('/api/board/posts/:id', ({ params }) => {
    const { me, response } = checkActiveMember();
    if (response) return response;
    const id = idParam.safeParse(params.id);
    if (!id.success) return invalidId();
    const post = findVisiblePost(id.data);
    if (!post) return notFound();
    if (post.authorId !== me.id) return forbidden();

    // soft 삭제 + 이미지 삭제
    post.deleted = true;
    deleteImages(post.imageKeys);
    return HttpResponse.json({ data: okSchema.parse({ ok: true }) });
  }),

  http.post('/api/board/posts/:id/comments', async ({ params, request }) => {
    const { me, response } = checkActiveMember();
    if (response) return response;
    const id = idParam.safeParse(params.id);
    if (!id.success) return invalidId();
    if (!findVisiblePost(id.data)) return notFound();
    const body = commentRequestSchema.safeParse(await request.json());
    if (!body.success) return validationError(body.error);

    const now = new Date().toISOString();
    const comment: MockCommentRecord = {
      id: createMockId(),
      postId: id.data,
      content: body.data.content,
      authorId: me.id,
      createdAt: now,
      updatedAt: now,
      hidden: false,
      deleted: false,
    };
    boardDb.comments.push(comment);
    return HttpResponse.json({ data: toBoardComment(comment) }, { status: 201 });
  }),

  http.patch('/api/board/comments/:id', async ({ params, request }) => {
    const { me, response } = checkActiveMember();
    if (response) return response;
    const id = idParam.safeParse(params.id);
    if (!id.success) return invalidId();
    const comment = findVisibleComment(id.data);
    if (!comment) return notFound();
    if (comment.authorId !== me.id) return forbidden();
    const body = commentRequestSchema.safeParse(await request.json());
    if (!body.success) return validationError(body.error);

    Object.assign(comment, { content: body.data.content, updatedAt: new Date().toISOString() });
    return HttpResponse.json({ data: toBoardComment(comment) });
  }),

  http.delete('/api/board/comments/:id', ({ params }) => {
    const { me, response } = checkActiveMember();
    if (response) return response;
    const id = idParam.safeParse(params.id);
    if (!id.success) return invalidId();
    const comment = findVisibleComment(id.data);
    if (!comment) return notFound();
    if (comment.authorId !== me.id) return forbidden();

    comment.deleted = true;
    return HttpResponse.json({ data: okSchema.parse({ ok: true }) });
  }),
];

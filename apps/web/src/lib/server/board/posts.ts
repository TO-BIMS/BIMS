import 'server-only';

import { apiErrors, buildPageMeta } from '@repo/api';
import {
  BoardComment,
  BoardPost,
  buildBoardPostSearch,
  connectDB,
  type BoardPostDoc,
} from '@repo/db';

import { POSTS_PER_PAGE } from '@/lib/constants';
import type { CreatePostRequest, PostDetail, PostPage } from '@/lib/schema/board';
import { removeObjects, toDisplayHtml } from '@/lib/storage';

import { isAuthor, loadBoardAuthors } from './board-authors';
import { postNotFound } from './board-errors';
import { checkWriteLimit } from './check-write-limit';
import { savePostImages } from './save-post-images';

// lean 결과의 _id (web은 mongoose를 직접 의존하지 않아 모델 필드 타입에서 가져온다)
type ObjectId = NonNullable<BoardPostDoc['authorId']>;
export type PostRecord = BoardPostDoc & { _id: ObjectId };

/** 사용자 화면에 보이는 것: 숨김·삭제 제외 */
export const VISIBLE = { hiddenAt: null, deletedAt: null };

/** 글별 댓글 수(숨김·삭제 제외). 한 페이지의 글을 aggregate 한 번으로 센다 (10번 "댓글 수") */
const countVisibleComments = async (postIds: ObjectId[]) => {
  const rows = await BoardComment.aggregate<{ _id: unknown; count: number }>([
    { $match: { postId: { $in: postIds }, ...VISIBLE } },
    { $group: { _id: '$postId', count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.count]));
};

export const findVisiblePost = async (id: string) => {
  await connectDB();
  const post = await BoardPost.findOne({ _id: id, ...VISIBLE }).lean<PostRecord>();
  if (!post) throw postNotFound();
  return post;
};

export const listPosts = async (page: number, q?: string): Promise<PostPage> => {
  await connectDB();
  const filter = { ...VISIBLE, ...(await buildBoardPostSearch(q)) };
  const [posts, total] = await Promise.all([
    BoardPost.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * POSTS_PER_PAGE)
      .limit(POSTS_PER_PAGE)
      .lean<PostRecord[]>(),
    BoardPost.countDocuments(filter),
  ]);
  const counts = await countVisibleComments(posts.map((post) => post._id));
  const authorOf = await loadBoardAuthors(posts);
  return {
    data: posts.map((post) => ({
      id: String(post._id),
      title: post.title,
      author: authorOf(post),
      commentCount: counts.get(String(post._id)) ?? 0,
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
    })),
    page: buildPageMeta({ page, limit: POSTS_PER_PAGE, total }),
  };
};

export const getPostDetail = async (id: string, viewerId?: string): Promise<PostDetail> => {
  const post = await findVisiblePost(id);
  const counts = await countVisibleComments([post._id]);
  const authorOf = await loadBoardAuthors([post]);
  // 탈퇴한 작성자의 글 이미지는 R2에서 지웠으므로 안내 자리로 보여 준다 (10번 탈퇴 2단계)
  const isDeleted = post.authorWithdrawn ? () => true : undefined;
  return {
    id: String(post._id),
    title: post.title,
    author: authorOf(post),
    commentCount: counts.get(String(post._id)) ?? 0,
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
    contentHtml: toDisplayHtml(post.contentHtml, isDeleted),
    imageKeys: post.imageKeys,
    isMine: isAuthor(post, viewerId),
  };
};

export const createPost = async (authorId: string, body: CreatePostRequest) => {
  // 연결에 실패하면 옮긴 이미지만 남으므로 DB를 먼저 연결한다
  await connectDB();
  await checkWriteLimit('BOARD_POST', authorId);
  const images = await savePostImages(body.contentHtml, body.imageKeys);
  const post = await BoardPost.create({ authorId, title: body.title, ...images });
  return { id: String(post._id) };
};

/** 작성자 본인의 보이는 글. 남의 글이면 403 */
const findOwnPost = async (id: string, authorId: string) => {
  const post = await findVisiblePost(id);
  if (!isAuthor(post, authorId)) throw apiErrors.forbidden();
  return post;
};

export const updatePost = async (id: string, authorId: string, body: CreatePostRequest) => {
  const post = await findOwnPost(id, authorId);
  const images = await savePostImages(body.contentHtml, body.imageKeys, post.imageKeys);
  await BoardPost.updateOne({ _id: post._id }, { $set: { title: body.title, ...images } });
  // 수정으로 빠진 이미지는 R2에서 지운다 (12번 "경로")
  await removeObjects(post.imageKeys.filter((key) => !images.imageKeys.includes(key)));
  return { id: String(post._id) };
};

export const deletePost = async (id: string, authorId: string) => {
  const post = await findOwnPost(id, authorId);
  await BoardPost.updateOne({ _id: post._id }, { $set: { deletedAt: new Date() } });
  await removeObjects(post.imageKeys);
  return { ok: true as const };
};

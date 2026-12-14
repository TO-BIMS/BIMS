import 'server-only';

import { apiErrors, buildPageMeta } from '@repo/api';
import {
  BoardComment,
  BoardPost,
  connectDB,
  memberUsers,
  type BoardCommentDoc,
  type BoardPostDoc,
} from '@repo/db';
import type { z } from 'zod';

import { adminPostListQuerySchema, type AdminPostDetail } from '@/lib/schema/board';
import { removeObjects, toDisplayHtml } from '@/lib/storage';
import { escapeRegex } from '@/lib/utils/text';

import { loadAdminBoardAuthors } from './admin-board-authors';

type ObjectId = NonNullable<BoardPostDoc['authorId']>;
type PostRecord = BoardPostDoc & { _id: ObjectId };
type CommentRecord = BoardCommentDoc & { _id: ObjectId };
type ListQuery = z.infer<typeof adminPostListQuerySchema>;

export const postNotFound = () => apiErrors.notFound('삭제되었거나 존재하지 않는 글입니다.');

/** 글별 댓글 수(삭제 제외, 숨김 포함). aggregate 한 번 */
const countComments = async (postIds: ObjectId[]) => {
  const rows = await BoardComment.aggregate<{ _id: unknown; count: number }>([
    { $match: { postId: { $in: postIds }, deletedAt: null } },
    { $group: { _id: '$postId', count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.count]));
};

/** 제목 또는 작성자 닉네임 부분 일치 (탈퇴 회원은 닉네임이 없으므로 제외) */
const buildSearch = async (q: string | undefined) => {
  if (!q) return {};
  const pattern = { $regex: escapeRegex(q), $options: 'i' };
  const authors = await memberUsers()
    .find({ name: pattern, withdrawnAt: null }, { projection: { _id: 1 } })
    .toArray();
  return { $or: [{ title: pattern }, { authorId: { $in: authors.map((user) => user._id) } }] };
};

const VISIBILITY_FILTER = {
  ALL: {},
  VISIBLE: { hiddenAt: null },
  HIDDEN: { hiddenAt: { $ne: null } },
};

export const listAdminPosts = async ({ page, limit, visibility, q }: ListQuery) => {
  await connectDB();
  const filter = { deletedAt: null, ...VISIBILITY_FILTER[visibility], ...(await buildSearch(q)) };
  const [posts, total] = await Promise.all([
    BoardPost.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<PostRecord[]>(),
    BoardPost.countDocuments(filter),
  ]);
  const counts = await countComments(posts.map((post) => post._id));
  const authorOf = await loadAdminBoardAuthors(posts);
  return {
    data: posts.map((post) => ({
      id: String(post._id),
      title: post.title,
      author: authorOf(post),
      commentCount: counts.get(String(post._id)) ?? 0,
      hiddenAt: post.hiddenAt?.toISOString() ?? null,
      createdAt: post.createdAt.toISOString(),
    })),
    page: buildPageMeta({ page, limit, total }),
  };
};

/** 삭제되지 않은 글(숨김 포함) */
const findPost = async (id: string) => {
  await connectDB();
  const post = await BoardPost.findOne({ _id: id, deletedAt: null }).lean<PostRecord>();
  if (!post) throw postNotFound();
  return post;
};

export const getAdminPostDetail = async (id: string): Promise<AdminPostDetail> => {
  const post = await findPost(id);
  const comments = await BoardComment.find({ postId: post._id, deletedAt: null })
    .sort({ createdAt: 1, _id: 1 })
    .lean<CommentRecord[]>();
  const authorOf = await loadAdminBoardAuthors([post, ...comments]);
  const isDeleted = post.authorWithdrawn ? () => true : undefined;
  return {
    id: String(post._id),
    title: post.title,
    author: authorOf(post),
    commentCount: comments.length,
    hiddenAt: post.hiddenAt?.toISOString() ?? null,
    createdAt: post.createdAt.toISOString(),
    contentHtml: toDisplayHtml(post.contentHtml, isDeleted),
    updatedAt: post.updatedAt.toISOString(),
    comments: comments.map((comment) => ({
      id: String(comment._id),
      content: comment.content,
      author: authorOf(comment),
      hiddenAt: comment.hiddenAt?.toISOString() ?? null,
      createdAt: comment.createdAt.toISOString(),
    })),
  };
};

/**
 * 숨김·해제. 이미 그 상태면 그대로 성공(명세 에러가 404뿐). 처음 숨긴 시각·관리자를 유지한다.
 * 관리자 처리는 글 수정이 아니므로 updatedAt("(수정됨)")을 바꾸지 않는다.
 */
export const setPostHidden = async (id: string, adminId: string, hidden: boolean) => {
  const post = await findPost(id);
  const update = hidden
    ? { $set: { hiddenAt: new Date(), hiddenBy: adminId } }
    : { $unset: { hiddenAt: 1, hiddenBy: 1 } };
  if (hidden !== Boolean(post.hiddenAt)) {
    await BoardPost.updateOne({ _id: post._id }, update, { timestamps: false });
  }
  return { ok: true as const };
};

/** soft 삭제 + 이미지 삭제. R2 실패는 응답을 바꾸지 않는다 */
export const deleteAdminPost = async (id: string) => {
  const post = await findPost(id);
  await BoardPost.updateOne(
    { _id: post._id },
    { $set: { deletedAt: new Date() } },
    { timestamps: false },
  );
  await removeObjects(post.imageKeys);
  return { ok: true as const };
};

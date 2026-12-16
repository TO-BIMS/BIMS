import 'server-only';

import { buildPageMeta } from '@repo/api';
import {
  BoardComment,
  BoardPost,
  buildBoardCommentSearch,
  connectDB,
  type BoardCommentDoc,
} from '@repo/db';
import type { ClientSession } from 'mongodb';
import type { z } from 'zod';

import { adminCommentListQuerySchema, type AdminCommentListItem } from '@/lib/schema/board';

import { loadAdminBoardAuthors } from './admin-board-authors';
import { postNotFound, VISIBILITY_FILTER } from './admin-posts';

type ObjectId = BoardCommentDoc['postId'];
type CommentRecord = BoardCommentDoc & { _id: ObjectId };
type ListQuery = z.infer<typeof adminCommentListQuerySchema>;

/** 모든 글의 댓글(숨김 포함, 삭제 제외), 최신순 (10번 admin, ADM-16 "댓글" 탭) */
// SPEC: 10 결정(2026-12-16) 삭제된 글에 달린 댓글은 뺀다. 관리자도 그 글을 열 수 없다
export const listAdminComments = async ({ page, limit, visibility, q }: ListQuery) => {
  await connectDB();
  const deletedPosts = await BoardPost.find({ deletedAt: { $ne: null } }, { _id: 1 }).lean<
    { _id: ObjectId }[]
  >();
  const filter = {
    deletedAt: null,
    postId: { $nin: deletedPosts.map((post) => post._id) },
    ...VISIBILITY_FILTER[visibility],
    ...(await buildBoardCommentSearch(q)),
  };
  const [comments, total] = await Promise.all([
    BoardComment.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<CommentRecord[]>(),
    BoardComment.countDocuments(filter),
  ]);
  const posts = await BoardPost.find(
    { _id: { $in: comments.map((comment) => comment.postId) } },
    { title: 1 },
  ).lean<{ _id: unknown; title: string }[]>();
  const titles = new Map(posts.map((post) => [String(post._id), post.title]));
  const authorOf = await loadAdminBoardAuthors(comments);
  const data: AdminCommentListItem[] = comments.map((comment) => ({
    id: String(comment._id),
    content: comment.content,
    author: authorOf(comment),
    hiddenAt: comment.hiddenAt?.toISOString() ?? null,
    createdAt: comment.createdAt.toISOString(),
    post: { id: String(comment.postId), title: titles.get(String(comment.postId)) ?? '' },
  }));
  return { data, page: buildPageMeta({ page, limit, total }) };
};

/** 삭제되지 않은 댓글(숨김 포함) */
const findComment = async (id: string, session?: ClientSession) => {
  await connectDB();
  const comment = await BoardComment.findOne({ _id: id, deletedAt: null }, null, {
    session,
  }).lean<CommentRecord>();
  if (!comment) throw postNotFound();
  return comment;
};

/** 숨김·해제. 글과 같은 규칙(이미 그 상태면 성공, updatedAt 유지) */
export const setCommentHidden = async (
  id: string,
  adminId: string,
  hidden: boolean,
  session?: ClientSession,
) => {
  const comment = await findComment(id, session);
  const update = hidden
    ? { $set: { hiddenAt: new Date(), hiddenBy: adminId } }
    : { $unset: { hiddenAt: 1, hiddenBy: 1 } };
  if (hidden !== Boolean(comment.hiddenAt)) {
    await BoardComment.updateOne({ _id: comment._id }, update, { timestamps: false, session });
  }
  return { ok: true as const };
};

export const deleteAdminComment = async (id: string) => {
  const comment = await findComment(id);
  await BoardComment.updateOne(
    { _id: comment._id },
    { $set: { deletedAt: new Date() } },
    { timestamps: false },
  );
  return { ok: true as const };
};

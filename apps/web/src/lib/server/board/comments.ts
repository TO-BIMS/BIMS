import 'server-only';

import { apiErrors } from '@repo/api';
import { BoardComment, connectDB, type BoardCommentDoc } from '@repo/db';

import type { BoardComment as BoardCommentResponse } from '@/lib/schema/board';

import { isAuthor, loadBoardAuthors } from './board-authors';
import { postNotFound } from './board-errors';
import { checkWriteLimit } from './check-write-limit';
import { findVisiblePost, VISIBLE } from './posts';

type CommentRecord = BoardCommentDoc & { _id: BoardCommentDoc['postId'] };

const toResponse = (
  comment: CommentRecord,
  authorOf: Awaited<ReturnType<typeof loadBoardAuthors>>,
  viewerId?: string,
): BoardCommentResponse => ({
  id: String(comment._id),
  content: comment.content,
  author: authorOf(comment),
  isMine: isAuthor(comment, viewerId),
  createdAt: comment.createdAt.toISOString(),
  updatedAt: comment.updatedAt.toISOString(),
});

/** 댓글 목록: 숨김·삭제 제외, 작성순. 글이 숨김·삭제면 404 */
export const listComments = async (postId: string, viewerId?: string) => {
  await findVisiblePost(postId);
  const comments = await BoardComment.find({ postId, ...VISIBLE })
    .sort({ createdAt: 1, _id: 1 })
    .lean<CommentRecord[]>();
  const authorOf = await loadBoardAuthors(comments);
  return comments.map((comment) => toResponse(comment, authorOf, viewerId));
};

export const createComment = async (postId: string, authorId: string, content: string) => {
  await findVisiblePost(postId);
  await checkWriteLimit('BOARD_COMMENT', authorId);
  const created = await BoardComment.create({ postId, authorId, content });
  const comment = created.toObject() as CommentRecord;
  return toResponse(comment, await loadBoardAuthors([comment]), authorId);
};

/** 작성자 본인의 보이는 댓글(글도 보여야 한다). 남의 댓글이면 403 */
const findOwnComment = async (id: string, authorId: string) => {
  await connectDB();
  const comment = await BoardComment.findOne({ _id: id, ...VISIBLE }).lean<CommentRecord>();
  if (!comment) throw postNotFound();
  await findVisiblePost(String(comment.postId));
  if (!isAuthor(comment, authorId)) throw apiErrors.forbidden();
  return comment;
};

export const updateComment = async (id: string, authorId: string, content: string) => {
  const comment = await findOwnComment(id, authorId);
  const updated = await BoardComment.findOneAndUpdate(
    { _id: comment._id },
    { $set: { content } },
    { returnDocument: 'after' },
  ).lean<CommentRecord>();
  if (!updated) throw postNotFound();
  return toResponse(updated, await loadBoardAuthors([updated]), authorId);
};

export const deleteComment = async (id: string, authorId: string) => {
  const comment = await findOwnComment(id, authorId);
  await BoardComment.updateOne({ _id: comment._id }, { $set: { deletedAt: new Date() } });
  return { ok: true as const };
};

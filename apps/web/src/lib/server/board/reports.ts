import 'server-only';

import { ApiError } from '@repo/api';
import { BoardComment, BoardReport, connectDB, type BoardCommentDoc } from '@repo/db';

import { isAuthor } from './board-authors';
import { postNotFound } from './board-errors';
import { findVisiblePost, VISIBLE } from './posts';

type ObjectId = BoardCommentDoc['postId'];
type CommentRecord = BoardCommentDoc & { _id: ObjectId };
type NewReport = {
  targetType: 'POST' | 'COMMENT';
  targetId: ObjectId;
  postId: ObjectId;
  reporterId: string;
  reason: string;
};

const cannotReportOwn = () =>
  new ApiError(400, 'CANNOT_REPORT_OWN', '내가 쓴 글이나 댓글은 신고할 수 없습니다.');

const saveReport = async (report: NewReport) => {
  try {
    await BoardReport.create(report);
  } catch (error) {
    // (targetType, targetId, reporterId) unique 인덱스: 동시에 두 번 눌러도 한 건만 남는다
    if ((error as { code?: number }).code === 11000) {
      throw new ApiError(409, 'ALREADY_REPORTED', '이미 신고했습니다.');
    }
    throw error;
  }
  return { ok: true as const };
};

/** 글 신고 (10번 "신고"). 숨김·삭제된 글은 404, 내 글은 400 */
export const reportPost = async (postId: string, reporterId: string, reason: string) => {
  const post = await findVisiblePost(postId);
  if (isAuthor(post, reporterId)) throw cannotReportOwn();
  return saveReport({
    targetType: 'POST',
    targetId: post._id,
    postId: post._id,
    reporterId,
    reason,
  });
};

/** 댓글 신고. 댓글이나 그 글이 숨김·삭제면 404, 내 댓글은 400 */
export const reportComment = async (commentId: string, reporterId: string, reason: string) => {
  await connectDB();
  const comment = await BoardComment.findOne({ _id: commentId, ...VISIBLE }).lean<CommentRecord>();
  if (!comment) throw postNotFound();
  await findVisiblePost(String(comment.postId));
  if (isAuthor(comment, reporterId)) throw cannotReportOwn();
  return saveReport({
    targetType: 'COMMENT',
    targetId: comment._id,
    postId: comment.postId,
    reporterId,
    reason,
  });
};

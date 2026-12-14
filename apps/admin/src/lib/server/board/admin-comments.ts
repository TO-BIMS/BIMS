import 'server-only';

import { BoardComment, connectDB, type BoardCommentDoc } from '@repo/db';

import { postNotFound } from './admin-posts';

type CommentRecord = BoardCommentDoc & { _id: BoardCommentDoc['postId'] };

/** 삭제되지 않은 댓글(숨김 포함) */
const findComment = async (id: string) => {
  await connectDB();
  const comment = await BoardComment.findOne({ _id: id, deletedAt: null }).lean<CommentRecord>();
  if (!comment) throw postNotFound();
  return comment;
};

/** 숨김·해제. 글과 같은 규칙(이미 그 상태면 성공, updatedAt 유지) */
export const setCommentHidden = async (id: string, adminId: string, hidden: boolean) => {
  const comment = await findComment(id);
  const update = hidden
    ? { $set: { hiddenAt: new Date(), hiddenBy: adminId } }
    : { $unset: { hiddenAt: 1, hiddenBy: 1 } };
  if (hidden !== Boolean(comment.hiddenAt)) {
    await BoardComment.updateOne({ _id: comment._id }, update, { timestamps: false });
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

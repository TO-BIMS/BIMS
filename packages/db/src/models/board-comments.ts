import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const boardCommentSchema = new Schema(
  {
    postId: { type: Schema.Types.ObjectId, ref: 'BoardPost', required: true, index: true },
    /** 회원(user._id). 탈퇴 시 null */
    authorId: { type: Schema.Types.ObjectId, default: null },
    authorWithdrawn: { type: Boolean, default: false },
    /** sanitize된 HTML */
    contentHtml: { type: String, required: true },
    imageKeys: [{ type: String }],
    hiddenAt: { type: Date },
    hiddenBy: { type: Schema.Types.ObjectId },
    deletedAt: { type: Date },
  },
  { timestamps: true, collection: 'board_comments' },
);

export type BoardCommentDoc = InferSchemaType<typeof boardCommentSchema>;
export const BoardComment =
  (mongoose.models.BoardComment as Model<BoardCommentDoc>) ??
  mongoose.model('BoardComment', boardCommentSchema);

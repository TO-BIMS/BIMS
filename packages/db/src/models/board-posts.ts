import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

// 작성자 닉네임과 기수 뱃지는 저장하지 않고 조회 시 user와 students에서 계산한다.
const boardPostSchema = new Schema(
  {
    /** 회원(user._id). 탈퇴 시 null */
    authorId: { type: Schema.Types.ObjectId, default: null },
    /** 탈퇴 시 true → "탈퇴한 사용자" 표시 */
    authorWithdrawn: { type: Boolean, default: false },
    title: { type: String, required: true },
    /** sanitize된 HTML */
    contentHtml: { type: String, required: true },
    /** 본문 이미지 키 (`board/`) */
    imageKeys: [{ type: String }],
    hiddenAt: { type: Date },
    hiddenBy: { type: Schema.Types.ObjectId },
    /** 삭제(soft) */
    deletedAt: { type: Date },
  },
  { timestamps: true, collection: 'board_posts' },
);

export type BoardPostDoc = InferSchemaType<typeof boardPostSchema>;
export const BoardPost =
  (mongoose.models.BoardPost as Model<BoardPostDoc>) ??
  mongoose.model('BoardPost', boardPostSchema);

import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { CMS_POST_STATUSES, CMS_POST_TYPES } from '../constants/enums';

const cmsPostSchema = new Schema(
  {
    type: { type: String, enum: CMS_POST_TYPES, required: true },
    title: { type: String, required: true },
    /** 인터뷰 주인공의 기수(cohorts._id). INTERVIEW는 필수, NEWS는 없음 (09번 기수 뱃지) */
    cohortId: { type: Schema.Types.ObjectId },
    /** sanitize된 HTML */
    contentHtml: { type: String, required: true },
    /** 썸네일 이미지 키 (`cms/`, 공개 버킷) */
    thumbnailKey: { type: String },
    /** 본문 이미지 키 (`cms/`, 글당 5개 이하). 빠진 이미지를 R2에서 지울 때 쓴다 */
    imageKeys: [{ type: String }],
    status: { type: String, enum: CMS_POST_STATUSES, default: 'DRAFT' },
    /** 처음 게시한 시각 (정렬 기준) */
    publishedAt: { type: Date },
    /** 비공개로 바꾼 시각. HIDDEN일 때만 있다 */
    hiddenAt: { type: Date },
    /** 관리자(admin_user._id) */
    authorId: { type: Schema.Types.ObjectId, required: true },
  },
  { timestamps: true, collection: 'cms_posts' },
);

export type CmsPostDoc = InferSchemaType<typeof cmsPostSchema>;
export const CmsPost =
  (mongoose.models.CmsPost as Model<CmsPostDoc>) ?? mongoose.model('CmsPost', cmsPostSchema);

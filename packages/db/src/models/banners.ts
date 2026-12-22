import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { BANNER_TEXT_COLORS } from '../constants/enums';
import {
  BANNER_ALT_MAX_LENGTH,
  BANNER_DESCRIPTION_MAX_LENGTH,
  BANNER_SUBTITLE_MAX_LENGTH,
  BANNER_TITLE_MAX_LENGTH,
} from '../constants/limits';

const bannerSchema = new Schema(
  {
    /** 정식 `cms/` 키, 공개 버킷 */
    imageKey: { type: String, required: true },
    /** 모바일 배경 이미지. 등록할 때 필수이고, 없는 옛 문서만 imageKey를 쓴다 */
    mobileImageKey: { type: String },
    textColor: { type: String, enum: BANNER_TEXT_COLORS, default: 'DARK' },
    alt: { type: String, required: true, maxlength: BANNER_ALT_MAX_LENGTH },
    subtitle: { type: String, required: true, maxlength: BANNER_SUBTITLE_MAX_LENGTH },
    title: { type: String, required: true, maxlength: BANNER_TITLE_MAX_LENGTH },
    description: { type: String, required: true, maxlength: BANNER_DESCRIPTION_MAX_LENGTH },
    linkUrl: { type: String },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'banners' },
);

export type BannerDoc = InferSchemaType<typeof bannerSchema>;
export const Banner =
  (mongoose.models.Banner as Model<BannerDoc>) ?? mongoose.model('Banner', bannerSchema);

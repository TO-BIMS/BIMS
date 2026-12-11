import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { BANNER_ALT_MAX_LENGTH } from '../constants/limits';

const bannerSchema = new Schema(
  {
    /** 정식 `cms/` 키, 공개 버킷 */
    imageKey: { type: String, required: true },
    alt: { type: String, required: true, maxlength: BANNER_ALT_MAX_LENGTH },
    linkUrl: { type: String },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'banners' },
);

export type BannerDoc = InferSchemaType<typeof bannerSchema>;
export const Banner =
  (mongoose.models.Banner as Model<BannerDoc>) ?? mongoose.model('Banner', bannerSchema);

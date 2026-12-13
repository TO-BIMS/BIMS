import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { COURSE_TEMPLATE_KEYS } from '../constants/enums';

const courseSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, match: /^[a-z0-9-]+$/ },
    templateKey: { type: String, enum: COURSE_TEMPLATE_KEYS, required: true },
    summary: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'courses' },
);

export type CourseDoc = InferSchemaType<typeof courseSchema>;
export const Course =
  (mongoose.models.Course as Model<CourseDoc>) ?? mongoose.model('Course', courseSchema);

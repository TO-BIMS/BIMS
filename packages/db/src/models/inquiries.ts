import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { INQUIRY_STATUSES, INQUIRY_TYPES } from '../constants/enums';
import { INQUIRY_CONTENT_MAX_LENGTH, NAME_MAX_LENGTH, NAME_MIN_LENGTH } from '../constants/limits';
import { consentSchema } from './consent';

const inquirySchema = new Schema(
  {
    name: { type: String, required: true, minlength: NAME_MIN_LENGTH, maxlength: NAME_MAX_LENGTH },
    email: { type: String, required: true, lowercase: true, trim: true },
    type: { type: String, enum: INQUIRY_TYPES, required: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course' },
    content: { type: String, required: true, maxlength: INQUIRY_CONTENT_MAX_LENGTH },
    status: { type: String, enum: INQUIRY_STATUSES, default: 'OPEN' },
    consent: { type: consentSchema, required: true },
    statusHistory: [
      new Schema(
        {
          from: { type: String, enum: INQUIRY_STATUSES, required: true },
          to: { type: String, enum: INQUIRY_STATUSES, required: true },
          by: { type: Schema.Types.ObjectId, required: true },
          at: { type: Date, required: true },
        },
        { _id: false },
      ),
    ],
    /** 답변 메일 발송 후 */
    reply: {
      type: new Schema(
        {
          body: { type: String, required: true },
          sentBy: { type: Schema.Types.ObjectId, required: true },
          sentAt: { type: Date, required: true },
        },
        { _id: false },
      ),
      default: undefined,
    },
  },
  { timestamps: true, collection: 'inquiries' },
);

export type InquiryDoc = InferSchemaType<typeof inquirySchema>;
export const Inquiry =
  (mongoose.models.Inquiry as Model<InquiryDoc>) ?? mongoose.model('Inquiry', inquirySchema);

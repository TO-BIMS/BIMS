import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

import { REPORT_FORMATS, REPORT_TYPES } from '../constants/enums';

const reportExportSchema = new Schema(
  {
    type: { type: String, enum: REPORT_TYPES, required: true },
    cohortId: { type: Schema.Types.ObjectId, ref: 'Cohort', required: true },
    format: { type: String, enum: REPORT_FORMATS, required: true },
    periodFrom: { type: Date, required: true },
    periodTo: { type: Date, required: true },
    exportedBy: { type: Schema.Types.ObjectId, required: true },
    exportedAt: { type: Date, required: true },
  },
  { timestamps: true, collection: 'report_exports' },
);

export type ReportExportDoc = InferSchemaType<typeof reportExportSchema>;
export const ReportExport =
  (mongoose.models.ReportExport as Model<ReportExportDoc>) ??
  mongoose.model('ReportExport', reportExportSchema);

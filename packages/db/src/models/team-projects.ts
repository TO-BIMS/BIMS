import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

/** 차수 안의 팀. 팀마다 _id를 가진다 (19번) */
const teamSchema = new Schema({
  number: { type: Number, required: true, min: 1 },
  /** 팀 명칭(별명) */
  name: { type: String },
  projectName: { type: String },
  topic: { type: String },
  repoUrl: { type: String },
  siteUrl: { type: String },
  /** 진척 0~100, 관리자 입력 */
  progress: { type: Number, default: 0, min: 0, max: 100 },
  /** 관리자 메모. 사용자 API에 노출 금지 */
  memo: { type: String },
  members: [
    new Schema(
      {
        studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
        role: { type: String, required: true },
      },
      { _id: false },
    ),
  ],
});

/** 팀 프로젝트. 문서 하나가 차수 하나 (19번) */
const teamProjectSchema = new Schema(
  {
    cohortId: { type: Schema.Types.ObjectId, ref: 'Cohort', required: true },
    round: { type: Number, required: true, min: 1 },
    title: { type: String, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    teams: [teamSchema],
  },
  { timestamps: true, collection: 'team_projects' },
);

teamProjectSchema.index({ cohortId: 1, round: 1 }, { unique: true });

export type TeamProjectDoc = InferSchemaType<typeof teamProjectSchema>;
export const TeamProject =
  (mongoose.models.TeamProject as Model<TeamProjectDoc>) ??
  mongoose.model('TeamProject', teamProjectSchema);

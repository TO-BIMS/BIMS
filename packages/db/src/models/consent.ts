import { Schema } from 'mongoose';

import { CONSENT_KINDS } from '../constants/enums';

/** 임베디드 동의 기록 `{ kind, version, agreedAt }` (16번 명세). */
export const consentSchema = new Schema(
  {
    kind: { type: String, enum: CONSENT_KINDS, required: true },
    version: { type: String, required: true },
    agreedAt: { type: Date, required: true },
  },
  { _id: false },
);

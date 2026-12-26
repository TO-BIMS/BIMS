import 'server-only';

import { connectDB, OperationSettings as OperationSettingsModel } from '@repo/db';
import { DEFAULT_OPERATION_SETTINGS } from '@repo/db/constants';
import { cache } from 'react';

import type { OperationSettings } from '@/lib/schema/settings';

const KEY = { key: 'default' } as const;

/** 위험 신호 기준 (20번). 다른 기능도 이 함수로만 읽는다. 저장된 문서가 없으면 기본값. 요청 하나에 한 번만 조회한다 */
export const getOperationSettings = cache(async (): Promise<OperationSettings> => {
  await connectDB();
  const saved = await OperationSettingsModel.findOne(KEY).lean();
  const { attendanceRateMin, consecutiveAbsenceAlert, lateCountAlert } =
    saved ?? DEFAULT_OPERATION_SETTINGS;
  return { attendanceRateMin, consecutiveAbsenceAlert, lateCountAlert };
});

/** 운영 설정 전체 교체. 감사 로그의 대상으로 쓸 문서 id를 돌려준다 */
export const saveOperationSettings = async (settings: OperationSettings, adminId: string) => {
  await connectDB();
  const saved = await OperationSettingsModel.findOneAndUpdate(
    KEY,
    { $set: { ...settings, updatedBy: adminId } },
    { upsert: true, returnDocument: 'after' },
  );
  return String(saved._id);
};

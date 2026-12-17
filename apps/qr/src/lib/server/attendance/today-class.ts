import 'server-only';

import { randomBytes } from 'node:crypto';

import { CohortQr, Schedule } from '@repo/db';
import { kstDateToUtc, utcToKstDate } from '@repo/utils';
import type { Types } from 'mongoose';

const DAY_MS = 24 * 60 * 60 * 1000;

export type TodayClass = { _id: Types.ObjectId; title: string; startAt: Date; endAt: Date };

/** 수업 시간 범위까지의 거리. 진행 중이면 0 */
const distanceFrom = (schedule: TodayClass, now: Date) =>
  Math.max(schedule.startAt.getTime() - now.getTime(), now.getTime() - schedule.endAt.getTime(), 0);

/** 그 기수의 오늘(KST) 수업(휴강 제외) 가운데 now에 가장 가까운 것 (08번 2026-12-17) */
export const findTodayClass = async (cohortId: Types.ObjectId, now: Date) => {
  const dayStart = kstDateToUtc(utcToKstDate(now));
  const classes = await Schedule.find(
    {
      cohortId,
      type: 'CLASS',
      canceledAt: null,
      startAt: { $gte: dayStart, $lt: new Date(dayStart.getTime() + DAY_MS) },
    },
    { title: 1, startAt: 1, endAt: 1 },
  ).lean<TodayClass[]>();
  classes.sort((a, b) => distanceFrom(a, now) - distanceFrom(b, now));
  return classes[0] ?? null;
};

/** 기수 QR 토큰. 기수 생성 때 만들지만 없으면 첫 조회 때 만든다 (08번) */
export const findQrToken = async (cohortId: Types.ObjectId) => {
  const qr = await CohortQr.findOneAndUpdate(
    { cohortId },
    { $setOnInsert: { token: randomBytes(24).toString('base64url') } },
    { upsert: true, new: true },
  ).lean();
  return qr!.token;
};

import { connectDB, EmailDailyCount } from '@repo/db';
import { EMAIL_CODE_DAILY_LIMIT } from '@repo/db/constants';

import { toKstDate } from './to-kst-date';

const KEEP_MS = 7 * 24 * 60 * 60 * 1000;

/** 오늘(KST) 발송 수를 1 올리고 올린 뒤의 값을 돌려준다 (13번 "세는 법") */
export const countEmailToday = async (now = new Date()): Promise<number> => {
  await connectDB();
  const doc = await EmailDailyCount.findOneAndUpdate(
    { date: toKstDate(now) },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(now.getTime() + KEEP_MS) } },
    { upsert: true, returnDocument: 'after' },
  );
  return doc.count;
};

/** 오늘 보낸 메일이 70통 미만일 때만 1통으로 세고 true. 막힌 인증번호는 발송 수를 올리지 않는다 (13번) */
export const reserveEmailCodeToday = async (now = new Date()): Promise<boolean> => {
  await connectDB();
  const date = toKstDate(now);
  await EmailDailyCount.updateOne(
    { date },
    { $setOnInsert: { count: 0, expiresAt: new Date(now.getTime() + KEEP_MS) } },
    { upsert: true },
  );
  const { modifiedCount } = await EmailDailyCount.updateOne(
    { date, count: { $lt: EMAIL_CODE_DAILY_LIMIT } },
    { $inc: { count: 1 } },
  );
  return modifiedCount === 1;
};

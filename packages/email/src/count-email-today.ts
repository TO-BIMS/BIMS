import { connectDB, EmailDailyCount } from '@repo/db';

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

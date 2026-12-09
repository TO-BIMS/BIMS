import { createHash } from 'node:crypto';

import { Types } from 'mongoose';

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;
const KST_OFFSET_MS = 9 * HOUR_MS;

/**
 * 라벨로 정해지는 ObjectId. 시드를 다시 돌려도 같은 문서가 같은 _id를 가져
 * 관리자 데모 계정 upsert·참조가 깨지지 않는다.
 */
export const seedId = (label: string): Types.ObjectId =>
  new Types.ObjectId(createHash('sha1').update(`bims-seed:${label}`).digest('hex').slice(0, 24));

/** 고정 시드 난수(mulberry32). 같은 seed면 같은 수열 */
export const createRandom = (seed: number) => {
  let state = seed >>> 0;
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number): number => min + Math.floor(next() * (max - min + 1));
  return { next, int };
};

export type SeedRandom = ReturnType<typeof createRandom>;

/** resetAt이 속한 KST 날짜의 자정(UTC Date) */
export const kstMidnight = (resetAt: Date): Date => {
  const kstMs = resetAt.getTime() + KST_OFFSET_MS;
  return new Date(Math.floor(kstMs / DAY_MS) * DAY_MS - KST_OFFSET_MS);
};

/** resetAt 기준 dayOffset일 뒤 KST hh:mm (UTC Date) */
export const kstAt = (resetAt: Date, dayOffset: number, hour = 0, minute = 0): Date =>
  new Date(
    kstMidnight(resetAt).getTime() + dayOffset * DAY_MS + hour * HOUR_MS + minute * MINUTE_MS,
  );

export const addMinutes = (date: Date, minutes: number): Date =>
  new Date(date.getTime() + minutes * MINUTE_MS);

export const addDays = (date: Date, days: number): Date => new Date(date.getTime() + days * DAY_MS);

const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/** 라벨로 정해지는 base62 문자열(초대 코드·QR 토큰용, 시드 전용) */
export const seedToken = (label: string, length: number): string => {
  const bytes = createHash('sha256').update(`bims-seed-token:${label}`).digest();
  return Array.from({ length }, (_, i) => BASE62[(bytes[i % bytes.length] ?? 0) % 62]).join('');
};

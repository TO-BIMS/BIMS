import { createHash, randomBytes } from 'node:crypto';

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

/** resetAt 기준 dayOffset일 뒤의 KST 요일 (0=일 ~ 6=토) */
export const kstWeekday = (resetAt: Date, dayOffset: number): number =>
  new Date(kstAt(resetAt, dayOffset).getTime() + KST_OFFSET_MS).getUTCDay();

export const addMinutes = (date: Date, minutes: number): Date =>
  new Date(date.getTime() + minutes * MINUTE_MS);

export const addDays = (date: Date, days: number): Date => new Date(date.getTime() + days * DAY_MS);

const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

// 62 * 4 = 248. 248 이상인 바이트는 버려서 문자마다 확률이 같게 한다(modulo bias 방지).
const UNBIASED_LIMIT = 248;

/**
 * 추측할 수 없는 base62 문자열(초대 코드·QR 토큰). 실행할 때마다 crypto.randomBytes로 새로 만든다.
 * 라벨 해시로 만들면 저장소 코드만 보고 유효한 코드·토큰을 계산할 수 있으므로 쓰지 않는다.
 */
export const randomToken = (length: number): string => {
  let result = '';
  while (result.length < length) {
    for (const byte of randomBytes(length * 2)) {
      if (byte < UNBIASED_LIMIT && result.length < length) {
        result += BASE62[byte % 62];
      }
    }
  }
  return result;
};

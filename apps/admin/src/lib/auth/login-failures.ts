import 'server-only';

import { AdminLoginFailure, connectDB } from '@repo/db';
import { getClientIp } from '@repo/utils';
import { APIError, isAPIError } from 'better-auth/api';

// 관리자 로그인 실패 횟수 차단 (02번 "관리자 로그인 보호"). 기준은 IP.
const MAX_FAILURES = 3;
const BLOCK_MS = 15 * 60 * 1000;
const PURGE_MS = 24 * 60 * 60 * 1000;

// SPEC: 02 PM 결정(2026-12-13) 문구의 N분은 남은 시간을 분 단위로 올림(30초 → 1분)
export const blockedMessage = (remainingMs: number) =>
  `로그인 시도가 너무 많습니다. ${Math.ceil(remainingMs / 60000)}분 후 다시 시도해 주세요.`;

/** 로그인 요청 전: 차단 중이면 429 RATE_LIMITED */
export const checkLoginBlocked = async (headers: Headers, now = new Date()) => {
  await connectDB();
  const failure = await AdminLoginFailure.findOne({ ip: getClientIp(headers) }).lean();
  if (!failure?.blockedUntil || failure.blockedUntil <= now) {
    return;
  }
  const remainingMs = failure.blockedUntil.getTime() - now.getTime();
  throw new APIError('TOO_MANY_REQUESTS', {
    code: 'RATE_LIMITED',
    message: blockedMessage(remainingMs),
    retryAfterSec: Math.ceil(remainingMs / 1000),
  });
};

/** 로그인 요청 후: 성공이면 기록 삭제, 이메일·비밀번호가 틀렸으면 횟수 +1(3번이면 15분 차단) */
export const recordLoginResult = async (headers: Headers, returned: unknown, now = new Date()) => {
  const ip = getClientIp(headers);
  await connectDB();
  if (!isAPIError(returned)) {
    await AdminLoginFailure.deleteOne({ ip });
    return;
  }
  // SPEC: 02 PM 결정(2026-12-13) 401 INVALID_EMAIL_OR_PASSWORD만 실패로 센다(형식 오류·비활성 계정 제외)
  if (returned.body?.code !== 'INVALID_EMAIL_OR_PASSWORD') {
    return;
  }
  const failure = await AdminLoginFailure.findOneAndUpdate(
    { ip },
    { $inc: { count: 1 }, $set: { purgeAt: new Date(now.getTime() + PURGE_MS) } },
    { upsert: true, returnDocument: 'after' },
  );
  if (failure.count >= MAX_FAILURES) {
    await AdminLoginFailure.updateOne(
      { ip },
      { $set: { blockedUntil: new Date(now.getTime() + BLOCK_MS), count: 0 } },
    );
  }
};

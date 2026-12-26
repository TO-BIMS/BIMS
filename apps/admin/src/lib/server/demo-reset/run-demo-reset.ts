import 'server-only';

import { ApiError } from '@repo/api';
import { connectDB, getMongoDb, JobLock } from '@repo/db';
import {
  buildSeed,
  deleteAllMembers,
  fillDatabase,
  readSeedAdminPasswords,
  seedFiles,
} from '@repo/db/seed';

import { deleteVisitorFiles, uploadSeedFiles } from '@/lib/storage';

const LOCK_NAME = 'demo-reset';
// 함수 실행 한도(300초)보다 길어야 실행 중에 잠금이 풀리지 않는다
const LOCK_MS = 6 * 60 * 1000;

/** 잠금이 없거나 만료됐으면 잡는다. 살아 있으면 name unique 인덱스에 걸려 409 */
const acquireLock = async (now: Date) => {
  await JobLock.createIndexes();
  const expiresAt = new Date(now.getTime() + LOCK_MS);
  try {
    await JobLock.updateOne(
      { name: LOCK_NAME, expiresAt: { $lte: now } },
      { $set: { expiresAt } },
      { upsert: true },
    );
  } catch (error) {
    if ((error as { code?: unknown }).code !== 11000) throw error;
    throw new ApiError(409, 'CONFLICT', '초기화가 이미 실행 중입니다.');
  }
  return expiresAt;
};

const resetDatabase = async (seed: ReturnType<typeof buildSeed>, now: Date) => {
  // SPEC: 17 PM 결정(2026-12-18) 방문자가 가입한 회원도 모두 지운다
  await deleteAllMembers(getMongoDb());
  await fillDatabase(seed, now);
};

const resetFiles = async (seed: ReturnType<typeof buildSeed>) => {
  const failedCount = await deleteVisitorFiles();
  // 일부를 지우지 못해도 예시 PDF는 다시 올린다
  await uploadSeedFiles(seedFiles(seed));
  if (failedCount > 0) throw new Error(`방문자 파일 ${failedCount}개를 지우지 못했습니다.`);
};

/** 데모 초기화 (17번 "실행 방식"). 다시 실행하면 언제나 시드 상태로 돌아온다 */
export const runDemoReset = async () => {
  // fillDatabase도 확인하지만, 그 전에 회원을 지우므로 여기서 먼저 멈춘다
  readSeedAdminPasswords();
  const now = new Date();
  await connectDB();
  const expiresAt = await acquireLock(now);
  try {
    const seed = buildSeed(now);
    try {
      await resetDatabase(seed, now);
    } catch {
      // SPEC: 17 PM 결정(2026-12-18) 실행 중에 생긴 방문자 문서와 부딪힐 수 있어 한 번만 다시 한다
      await resetDatabase(seed, now);
    }
    await resetFiles(seed);
  } finally {
    // 만료된 뒤 다른 실행이 잡은 잠금은 풀지 않는다
    await JobLock.deleteOne({ name: LOCK_NAME, expiresAt });
  }
};

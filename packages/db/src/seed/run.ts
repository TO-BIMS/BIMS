import { connectDB, getMongoClient, getMongoDb } from '../lib/connect';
import { EmailDailyCount } from '../models';
import { buildSeed } from './build-seed';
import { fillDatabase } from './fill-database';

// pnpm seed: development DB를 17번 명세의 시드 상태로 채운다.
// 실행: 루트에서 `pnpm seed` (apps/admin/.env.local 사용)
// 데모 계정 아이디와 회원 비밀번호는 data/accounts.ts 상수, 관리자 비밀번호는 환경 변수
// SEED_SUPER_ADMIN_PASSWORD·SEED_ADMIN_PASSWORD다(없거나 규칙에 맞지 않으면 아무것도 지우지 않고 멈춘다).

const write = (line: string) => process.stdout.write(`${line}\n`);

const fail = (message: string): never => {
  process.stderr.write(`[seed] ${message}\n`);
  process.exit(1);
};

/** prod에 실수로 시드하지 않도록 dev 클러스터(호스트에 `-dev`)만 허용한다 */
const assertDevDatabase = () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    fail('MONGODB_URI가 없습니다. apps/admin/.env.local을 확인해 주세요.');
  }
  const host = new URL(uri as string).hostname;
  if (!host.includes('-dev')) {
    fail(`development 클러스터가 아니라서 중단합니다(host: ${host}).`);
  }
};

const main = async () => {
  assertDevDatabase();

  const now = new Date();
  await connectDB();
  const db = getMongoDb();
  write(`[seed] ${db.databaseName} 시드 시작 (resetAt ${now.toISOString()})`);

  const counts = await fillDatabase(buildSeed(now), now);
  // 데모 초기화는 비우지 않는다(17번 "대상 컬렉션"). 개발 DB에서만 비운다
  await db.collection('email_daily_counts').deleteMany({});
  await EmailDailyCount.syncIndexes();

  for (const [name, count] of Object.entries(counts)) {
    write(`  ${name.padEnd(22)} ${count}`);
  }
  write(`[seed] 완료 (${((Date.now() - now.getTime()) / 1000).toFixed(1)}초)`);
};

main()
  .catch((error: unknown) => {
    fail(error instanceof Error ? error.message : String(error));
  })
  .finally(() => getMongoClient().close());

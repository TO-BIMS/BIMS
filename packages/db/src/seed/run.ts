import { randomBytes } from 'node:crypto';

import { NICKNAME_COLLATION } from '../constants';
import { connectDB, getMongoClient, getMongoDb } from '../lib/connect';
import * as models from '../models';
import { replaceMemberUsers, resetAdminUsers } from './auth-users';
import { buildSeed, type SeedData } from './build-seed';
import { SEED_MEMBER_ACCOUNTS, SEED_MEMBER_PASSWORD, seedAdminPassword } from './data/accounts';

// pnpm seed: development DB를 17번 명세의 시드 상태로 채운다.
// 실행: 루트에서 `pnpm seed` (apps/admin/.env.local의 MONGODB_URI 사용)
// 데모 계정 아이디·비밀번호는 data/accounts.ts 상수다(팀 공용, 누가 실행해도 바뀌지 않음).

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

const MODEL_BY_COLLECTION: Record<keyof SeedData['collections'], { syncIndexes: () => unknown }> = {
  courses: models.Course,
  cohorts: models.Cohort,
  schedules: models.Schedule,
  applications: models.Application,
  students: models.Student,
  invite_codes: models.InviteCode,
  cohort_qr: models.CohortQr,
  attendances: models.Attendance,
  banners: models.Banner,
  cms_posts: models.CmsPost,
  board_posts: models.BoardPost,
  board_comments: models.BoardComment,
  board_reports: models.BoardReport,
  inquiries: models.Inquiry,
  report_exports: models.ReportExport,
  assignments: models.Assignment,
  assignment_submissions: models.AssignmentSubmission,
  team_projects: models.TeamProject,
  audit_logs: models.AuditLog,
  operation_settings: models.OperationSettings,
};

const main = async () => {
  assertDevDatabase();

  const now = new Date();
  const seed = buildSeed(now);
  await connectDB();
  const db = getMongoDb();

  write(`[seed] ${db.databaseName} 시드 시작 (resetAt ${now.toISOString()})`);

  for (const [name, docs] of Object.entries(seed.collections)) {
    const collection = name as keyof SeedData['collections'];
    await db.collection(collection).deleteMany({});
    if (docs.length > 0) {
      await db
        .collection(collection)
        .insertMany(docs.map((doc) => ({ createdAt: now, ...doc, updatedAt: now })));
    }
    await MODEL_BY_COLLECTION[collection].syncIndexes();
    write(`  ${collection.padEnd(22)} ${docs.length}`);
  }

  await db.collection('admin_login_failures').deleteMany({});
  await models.AdminLoginFailure.syncIndexes();
  await db.collection('public_form_rate_limits').deleteMany({});
  await models.PublicFormRateLimit.syncIndexes();
  await db.collection('email_daily_counts').deleteMany({});
  await models.EmailDailyCount.syncIndexes();
  await db.collection('rateLimit').deleteMany({});
  // Better Auth 컬렉션이라 syncIndexes가 닿지 않는다(01번 "인덱스 요약")
  await db
    .collection('user')
    .createIndex({ name: 1 }, { unique: true, collation: NICKNAME_COLLATION });

  // SPEC: 17 밴 계정은 실행마다 무작위 비밀번호(아무도 로그인 못 하게, 저장소에 남기지 않음, PM 2026-12-14)
  const memberPassword = (user: { email: string }) =>
    user.email === SEED_MEMBER_ACCOUNTS.banned.email
      ? randomBytes(24).toString('base64url')
      : SEED_MEMBER_PASSWORD;
  const memberCount = await replaceMemberUsers(db, seed.memberUsers, memberPassword, now);
  write(`  ${'user (회원)'.padEnd(22)} ${memberCount}`);
  const admins = await resetAdminUsers(db, seed.adminUsers, (u) => seedAdminPassword(u.email), now);
  write(`  ${'admin_user'.padEnd(22)} ${admins.kept} (데모 외 관리자 ${admins.removed}개 삭제)`);

  write('[seed] 완료');
};

main()
  .catch((error: unknown) => {
    fail(error instanceof Error ? error.message : String(error));
  })
  .finally(() => getMongoClient().close());

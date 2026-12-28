import { randomBytes } from 'node:crypto';

import { NICKNAME_COLLATION } from '../constants';
import { connectDB, getMongoDb } from '../lib/connect';
import * as models from '../models';
import { replaceMemberUsers, resetAdminUsers } from './auth-users';
import type { SeedData } from './build-seed';
import {
  readSeedAdminPasswords,
  SEED_MEMBER_ACCOUNTS,
  SEED_MEMBER_PASSWORD,
} from './data/accounts';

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

/**
 * DB를 시드 상태로 채운다. `pnpm seed`와 데모 초기화(17번)가 함께 쓴다. 컬렉션은 drop하지 않고 문서만 지운다.
 * 시드가 아닌 회원은 건드리지 않는다(초기화는 이 함수 전에 deleteAllMembers를 부른다). 넣은 개수를 돌려준다.
 */
export const fillDatabase = async (seed: SeedData, now: Date) => {
  const adminPasswords = readSeedAdminPasswords();
  await connectDB();
  const db = getMongoDb();
  const counts: Record<string, number> = {};

  for (const [name, docs] of Object.entries(seed.collections)) {
    const collection = name as keyof SeedData['collections'];
    await db.collection(collection).deleteMany({});
    if (docs.length > 0) {
      await db.collection(collection).insertMany(
        // updatedAt을 now로 두면 시드 글·댓글에 모두 "(수정됨)"이 붙는다 (10번)
        docs.map((doc) => ({ createdAt: now, updatedAt: doc.createdAt ?? now, ...doc })),
      );
    }
    await MODEL_BY_COLLECTION[collection].syncIndexes();
    counts[collection] = docs.length;
  }

  await db.collection('admin_login_failures').deleteMany({});
  await models.AdminLoginFailure.syncIndexes();
  await db.collection('public_form_rate_limits').deleteMany({});
  await models.PublicFormRateLimit.syncIndexes();
  await db.collection('email_verifications').deleteMany({});
  await models.EmailVerification.syncIndexes();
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
  counts['user (회원)'] = await replaceMemberUsers(db, seed.memberUsers, memberPassword, now);
  const admins = await resetAdminUsers(
    db,
    seed.adminUsers,
    (u) => adminPasswords.get(u.email)!,
    now,
  );
  counts.admin_user = admins.kept;
  counts['삭제한 데모 외 관리자'] = admins.removed;
  return counts;
};

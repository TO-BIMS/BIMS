import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { deleteAllMembers } from './auth-users';
import { buildSeed } from './build-seed';
import { fillDatabase } from './fill-database';

type Doc = Record<string, unknown>;

// 이 파일의 코드가 쓰는 조건(같은 값, $in, $nin, $or)만 알아듣는 메모리 DB
const store: Record<string, Doc[]> = {};
const isMatch = (doc: Doc, filter: Doc): boolean =>
  Object.entries(filter).every(([key, want]) => {
    if (key === '$or') return (want as Doc[]).some((part) => isMatch(doc, part));
    const value = String(doc[key]);
    const { $in, $nin } = want as { $in?: unknown[]; $nin?: unknown[] };
    if ($in) return $in.map(String).includes(value);
    if ($nin) return !$nin.map(String).includes(value);
    return value === String(want);
  });

const collection = (name: string) => ({
  deleteMany: async (filter: Doc) => {
    store[name] = (store[name] ?? []).filter((doc) => !isMatch(doc, filter));
  },
  insertMany: async (docs: Doc[]) => {
    store[name] = [...(store[name] ?? []), ...docs];
  },
  find: (filter: Doc) => ({
    toArray: async () => (store[name] ?? []).filter((doc) => isMatch(doc, filter)),
  }),
  replaceOne: async (filter: Doc, doc: Doc) => {
    store[name] = [...(store[name] ?? []).filter((item) => !isMatch(item, filter)), doc];
  },
  updateOne: async (filter: Doc, { $set, $setOnInsert }: { $set: Doc; $setOnInsert: Doc }) => {
    const found = (store[name] ?? []).find((doc) => isMatch(doc, filter));
    if (found) Object.assign(found, $set);
    else store[name] = [...(store[name] ?? []), { ...filter, ...$setOnInsert, ...$set }];
  },
  createIndex: async () => name,
});
const db = { collection } as unknown as Parameters<typeof deleteAllMembers>[0];

vi.mock('../lib/connect', () => ({
  connectDB: async () => undefined,
  getMongoDb: () => ({ collection }),
}));
vi.mock('../models', () => {
  const model = { syncIndexes: async () => undefined };
  return {
    AdminLoginFailure: model,
    Application: model,
    Assignment: model,
    AssignmentSubmission: model,
    Attendance: model,
    AuditLog: model,
    Banner: model,
    BoardComment: model,
    BoardPost: model,
    BoardReport: model,
    CmsPost: model,
    Cohort: model,
    CohortQr: model,
    Course: model,
    EmailVerification: model,
    Inquiry: model,
    InviteCode: model,
    OperationSettings: model,
    PublicFormRateLimit: model,
    ReportExport: model,
    Schedule: model,
    Student: model,
    TeamProject: model,
  };
});
vi.mock('better-auth/crypto', () => ({
  hashPassword: async (password: string) => `hash:${password}`,
}));

const now = new Date('2026-12-18T19:00:00.000Z');
const seed = buildSeed(now);
const seedMember = seed.memberUsers[0]!;
const seedAdmin = seed.adminUsers[0]!;
const ids = (name: string) => (store[name] ?? []).map((doc) => String(doc._id)).sort();

beforeEach(() => {
  vi.stubEnv('SEED_SUPER_ADMIN_PASSWORD', 'Fake-super-1');
  vi.stubEnv('SEED_ADMIN_PASSWORD', 'Fake-admin-1');
  for (const name of Object.keys(store)) delete store[name];
  store.user = [
    { _id: 'visitor', name: '방문자', email: 'visitor@example.com' },
    { ...seedMember, name: '바뀐닉네임', status: 'BANNED' },
  ];
  store.account = [{ userId: 'visitor' }, { userId: seedMember._id }];
  store.session = [{ userId: 'visitor' }, { userId: seedMember._id }];
  store.admin_user = [{ _id: 'visitor-admin' }, { ...seedAdmin, role: 'manager', banned: true }];
  store.admin_account = [{ userId: 'visitor-admin' }];
  store.admin_session = [{ userId: 'visitor-admin' }, { userId: seedAdmin._id }];
  store.board_posts = [{ _id: 'visitor-post' }];
  store.email_daily_counts = [{ date: '2026-12-18', count: 3 }];
  store.job_locks = [{ name: 'demo-reset' }];
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('fillDatabase (pnpm seed와 데모 초기화 공용)', () => {
  it('pnpm seed: 시드 회원만 원래대로 바꾸고 다른 회원은 그대로 둔다', async () => {
    await fillDatabase(seed, now);

    expect(ids('user')).toEqual(['visitor', ...seed.memberUsers.map((u) => String(u._id))].sort());
    expect(store.user?.find((u) => String(u._id) === String(seedMember._id))).toMatchObject({
      name: seedMember.name,
      status: seedMember.status,
    });
    expect(store.session).toEqual([{ userId: 'visitor' }]);
    expect(store.account).toContainEqual({ userId: 'visitor' });
  });

  it('데모 초기화: 회원·세션·계정을 모두 지우면 시드 회원만 남는다', async () => {
    await deleteAllMembers(db);
    expect([store.user, store.session, store.account]).toEqual([[], [], []]);

    await fillDatabase(seed, now);
    expect(ids('user')).toEqual(seed.memberUsers.map((u) => String(u._id)).sort());
    expect(store.account).toHaveLength(seed.memberUsers.length);
    expect(store.session).toEqual([]);
  });

  it('방문자 문서와 관리자는 지우고, 데모 관리자는 세션을 남긴 채 원래대로 되돌린다', async () => {
    await fillDatabase(seed, now);

    expect(ids('board_posts')).toEqual(
      seed.collections.board_posts.map((d) => String(d._id)).sort(),
    );
    expect(ids('admin_user')).toEqual(seed.adminUsers.map((u) => String(u._id)).sort());
    expect(store.admin_user?.find((u) => String(u._id) === String(seedAdmin._id))).toMatchObject({
      role: 'super_admin',
      banned: false,
    });
    expect(store.admin_session).toEqual([{ userId: seedAdmin._id }]);
  });

  it('updatedAt은 작성 시각과 같고, 작성 시각이 없는 문서는 둘 다 now다', async () => {
    await fillDatabase(seed, now);

    for (const doc of [...store.board_posts!, ...store.board_comments!]) {
      expect(doc.createdAt).not.toEqual(now);
      expect(doc.updatedAt).toEqual(doc.createdAt);
    }
    expect(seed.collections.banners[0]).not.toHaveProperty('createdAt');
    expect(store.banners?.[0]).toMatchObject({ createdAt: now, updatedAt: now });
  });

  it('관리자 비밀번호는 환경 변수 값으로 넣는다 (admin·manager는 같은 값)', async () => {
    await fillDatabase(seed, now);
    const passwords = seed.adminUsers.map(
      (u) => store.admin_account?.find((a) => String(a.userId) === String(u._id))?.password,
    );
    expect(passwords).toEqual(['hash:Fake-super-1', 'hash:Fake-admin-1', 'hash:Fake-admin-1']);
  });

  it.each([
    ['없음', undefined],
    ['빈 값', ''],
    ['9자', 'Fake-pw-1'],
    ['대문자 없음', 'fake-admin-1'],
    ['숫자 없음', 'Fake-admin-x'],
    ['특수문자 없음', 'Fakeadmin11'],
  ])('관리자 비밀번호가 %s이면 이름만 알리고 아무것도 지우지 않는다', async (_, value) => {
    const before = structuredClone(store);
    for (const name of ['SEED_SUPER_ADMIN_PASSWORD', 'SEED_ADMIN_PASSWORD']) {
      vi.stubEnv('SEED_SUPER_ADMIN_PASSWORD', 'Fake-super-1');
      vi.stubEnv('SEED_ADMIN_PASSWORD', 'Fake-admin-1');
      vi.stubEnv(name, value);
      await expect(fillDatabase(seed, now)).rejects.toThrow(
        new Error(`${name} 환경 변수가 없거나 관리자 비밀번호 규칙에 맞지 않습니다.`),
      );
      expect(structuredClone(store)).toEqual(before);
    }
  });

  it('메일 발송 수와 작업 잠금은 건드리지 않는다', async () => {
    await fillDatabase(seed, now);
    expect(store.email_daily_counts).toEqual([{ date: '2026-12-18', count: 3 }]);
    expect(store.job_locks).toEqual([{ name: 'demo-reset' }]);
  });

  it('두 번 실행해도 문서 수가 같다', async () => {
    await deleteAllMembers(db);
    await fillDatabase(seed, now);
    const first = Object.entries(store).map(([name, docs]) => [name, docs.length]);
    await deleteAllMembers(db);
    await fillDatabase(seed, now);
    expect(Object.entries(store).map(([name, docs]) => [name, docs.length])).toEqual(first);
  });
});

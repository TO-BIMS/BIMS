// @vitest-environment node
import { apiErrors } from '@repo/api';
import {
  Assignment,
  AssignmentSubmission,
  Cohort,
  Student,
  TeamProject,
  toObjectId,
} from '@repo/db';
import { kstDateToUtc } from '@repo/utils';
import type { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  DELETE as deleteAssignment,
  PATCH as patchAssignment,
} from '@/app/api/assignments/[id]/route';
import { GET as getFile } from '@/app/api/assignments/[id]/submissions/[studentId]/file/route';
import { PUT as putSubmission } from '@/app/api/assignments/[id]/submissions/[studentId]/route';
import { GET as getSubmissions } from '@/app/api/assignments/[id]/submissions/route';
import { POST as postAssignment } from '@/app/api/cohorts/[id]/assignments/route';
import { POST as postProject } from '@/app/api/cohorts/[id]/team-projects/route';
import { DELETE as deleteProject, PATCH as patchProject } from '@/app/api/team-projects/[id]/route';
import {
  DELETE as deleteTeam,
  PUT as putTeam,
} from '@/app/api/team-projects/[id]/teams/[teamId]/route';
import { POST as postTeam } from '@/app/api/team-projects/[id]/teams/route';
import { requireAdmin } from '@/lib/auth';
import { recordAudit } from '@/lib/server/audit';

const oid = (n: number) => toObjectId(n.toString(16).padStart(24, '0'));
const COHORT = oid(1);
const ID = oid(2); // 과제·차수
const ADMIN = oid(3);
const TEAM_A = oid(4);
const TEAM_B = oid(5);
const DUE = new Date('2026-12-01T14:59:00Z');
const FILE = {
  key: 'assignments/a.pdf',
  fileName: '1차과제.pdf',
  size: 10,
  mime: 'application/pdf',
};

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@/lib/storage', () => ({
  publicUrl: (key: string) => key,
  createDownloadUrl: vi.fn(async (key: string) => `https://r2.example.com/${key}?sig`),
}));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@/lib/server/schedules', () => ({ listSchedules: vi.fn() }));
vi.mock('@/lib/server/settings', () => ({ getOperationSettings: vi.fn() }));
vi.mock('@/lib/server/admin-users', () => ({
  findAdminNames: vi.fn(async () => new Map([['000000000000000000000003', '데모 관리자']])),
}));
vi.mock('@repo/db', async (importOriginal) => {
  const original = await importOriginal<typeof import('@repo/db')>();
  const ObjectId = original.toObjectId('0'.repeat(24)).constructor;
  const model = () => ({
    find: vi.fn(),
    findOne: vi.fn(),
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findOneAndUpdate: vi.fn(),
    create: vi.fn(),
    exists: vi.fn(),
    updateOne: vi.fn(),
    deleteOne: vi.fn(),
  });
  return {
    connectDB: vi.fn(async () => ({ Types: { ObjectId } })),
    toObjectId: original.toObjectId,
    Assignment: model(),
    AssignmentSubmission: model(),
    Cohort: model(),
    Student: model(),
    TeamProject: model(),
  };
});

const query = (value: unknown) => {
  const result = { sort: () => result, lean: async () => value };
  return result as never;
};
const call = async (
  handler: unknown,
  params: Record<string, Types.ObjectId>,
  body?: object,
): Promise<{ status: number; data: never; error: { code: string; fields?: object } }> => {
  const entries = Object.entries(params).map(([key, value]) => [key, String(value)]);
  const request = new Request('http://localhost/api', {
    method: body ? 'POST' : 'GET',
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const response = await (handler as typeof postTeam)(request, {
    params: Promise.resolve(Object.fromEntries(entries)),
  } as never);
  return { status: response.status, ...(await response.json()) };
};
const lastAudit = () => vi.mocked(recordAudit).mock.lastCall?.[1];

const assignment = {
  _id: ID,
  cohortId: COHORT,
  round: 1,
  title: '과제',
  description: '',
  dueAt: DUE,
};
const submission = (studentId: Types.ObjectId, overrides = {}) => ({
  assignmentId: ID,
  studentId,
  submittedAt: DUE,
  source: 'ADMIN',
  checkedBy: ADMIN,
  ...overrides,
});
const student = (n: number, status = 'ENROLLED') => ({ _id: oid(n), name: `수강생${n}`, status });
const team = (id: Types.ObjectId, number: number, members: number[]) => ({
  _id: id,
  number,
  progress: 10,
  members: members.map((n) => ({ studentId: oid(n), role: '개발' })),
});
const project = (teams: ReturnType<typeof team>[] = []) => ({
  _id: ID,
  cohortId: COHORT,
  round: 2,
  title: '2차 팀 프로젝트',
  startDate: kstDateToUtc('2026-12-01'),
  endDate: kstDateToUtc('2026-12-31'),
  teams,
});
const teamBody = (members: number[]) => ({
  name: null,
  projectName: null,
  topic: null,
  repoUrl: null,
  siteUrl: null,
  progress: 50,
  memo: null,
  members: members.map((n) => ({ studentId: String(oid(n)), role: '팀장' })),
});
const duplicateKey = () => Object.assign(new Error('duplicate'), { code: 11000 });

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(requireAdmin).mockResolvedValue({
    session: { user: { id: String(ADMIN) } },
    role: 'admin',
  } as never);
  vi.mocked(Cohort.findById).mockReturnValue(
    query({ _id: COHORT, name: 'FE 16기', endDate: kstDateToUtc('2027-04-30') }),
  );
  vi.mocked(Assignment.findById).mockReturnValue(query(assignment));
  vi.mocked(Student.find).mockReturnValue(query([student(11), student(12)]));
  vi.mocked(Student.findOne).mockReturnValue(query(student(11)));
  vi.mocked(AssignmentSubmission.find).mockReturnValue(query([]));
  vi.mocked(TeamProject.findById).mockReturnValue(query(project()));
  vi.mocked(TeamProject.findOneAndUpdate).mockReturnValue(query({}));
});

describe('권한 (19번)', () => {
  it('쓰기 API는 모두 ASSIGNMENTS 권한이고 없으면 403', async () => {
    const assignmentBody = { title: 'a', description: '', dueAt: DUE.toISOString() };
    const projectBody = { title: 'a', startDate: '2026-12-01', endDate: '2026-12-01' };
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.forbidden());
    const writes: [unknown, Record<string, Types.ObjectId>, object?][] = [
      [postAssignment, { id: COHORT }, assignmentBody],
      [patchAssignment, { id: ID }, assignmentBody],
      [deleteAssignment, { id: ID }],
      [putSubmission, { id: ID, studentId: oid(11) }, { submitted: true }],
      [postProject, { id: COHORT }, projectBody],
      [patchProject, { id: ID }, projectBody],
      [deleteProject, { id: ID }],
      [postTeam, { id: ID }, teamBody([])],
      [putTeam, { id: ID, teamId: TEAM_A }, teamBody([])],
      [deleteTeam, { id: ID, teamId: TEAM_A }],
    ];
    for (const [handler, params, body] of writes) {
      expect((await call(handler, params, body)).status).toBe(403);
    }
    for (const [, access] of vi.mocked(requireAdmin).mock.calls) {
      expect(access).toBe('ASSIGNMENTS');
    }
    expect(requireAdmin).toHaveBeenCalledTimes(writes.length);
    expect(recordAudit).not.toHaveBeenCalled();
  });
});

describe('수업 과제 (19번)', () => {
  const body = { title: '과제', description: '', dueAt: DUE.toISOString() };

  it('차수는 가장 큰 차수 + 1이고, 겹치면 다시 매긴다', async () => {
    vi.mocked(Assignment.findOne)
      .mockReturnValueOnce(query({ round: 1 }))
      .mockReturnValueOnce(query({ round: 2 }))
      .mockReturnValueOnce(query({ ...assignment, round: 3 }));
    vi.mocked(Assignment.create)
      .mockRejectedValueOnce(duplicateKey())
      .mockResolvedValueOnce({} as never);
    const response = await call(postAssignment, { id: COHORT }, body);
    expect(response.status).toBe(201);
    expect(response.data).toMatchObject({ round: 3, submittedCount: 0, studentCount: 2 });
    expect(Assignment.create).toHaveBeenLastCalledWith(expect.objectContaining({ round: 3 }));
    expect(lastAudit()).toEqual({
      action: 'ASSIGNMENT',
      targetId: String(ID),
      summary: 'FE 16기 3차 과제 생성',
    });
  });

  it('3번 모두 겹치면 500이고 감사 로그가 없다', async () => {
    vi.mocked(Assignment.findOne).mockReturnValue(query(null));
    vi.mocked(Assignment.create).mockRejectedValue(duplicateKey());
    expect((await call(postAssignment, { id: COHORT }, body)).status).toBe(500);
    expect(Assignment.create).toHaveBeenCalledTimes(3);
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('제출 기록이 있으면 삭제하지 않는다', async () => {
    vi.mocked(AssignmentSubmission.exists).mockResolvedValue({ _id: ID } as never);
    const response = await call(deleteAssignment, { id: ID });
    expect([response.status, response.error.code]).toEqual([409, 'ASSIGNMENT_HAS_SUBMISSIONS']);
    expect(Assignment.deleteOne).not.toHaveBeenCalled();
    vi.mocked(AssignmentSubmission.exists).mockResolvedValue(null);
    expect(await call(deleteAssignment, { id: ID })).toEqual({ status: 200, data: { ok: true } });
    expect(lastAudit()!.summary).toBe('FE 16기 1차 과제 삭제');
  });

  it('제출 목록: 제출하지 않은 수강생도 나오고 파일 키는 내보내지 않는다', async () => {
    vi.mocked(AssignmentSubmission.find).mockReturnValue(
      query([submission(oid(11), { file: FILE }), submission(oid(99))]),
    );
    expect((await call(getSubmissions, { id: ID })).data).toEqual([
      {
        studentId: String(oid(11)),
        studentName: '수강생11',
        submitted: true,
        submittedAt: DUE.toISOString(),
        source: 'ADMIN',
        checkedBy: { id: String(ADMIN), name: '데모 관리자' },
        file: { fileName: '1차과제.pdf', size: 10 },
      },
      {
        studentId: String(oid(12)),
        studentName: '수강생12',
        submitted: false,
        submittedAt: null,
        source: null,
        checkedBy: null,
        file: null,
      },
    ]);
  });

  it('제출 체크: 기존 기록은 바꾸지 않고, 바뀐 것이 없어도 감사 로그를 남긴다', async () => {
    vi.mocked(AssignmentSubmission.findOne).mockReturnValue(query(submission(oid(11))));
    const response = await call(putSubmission, { id: ID, studentId: oid(11) }, { submitted: true });
    expect(response.data).toMatchObject({ submitted: true, submittedAt: DUE.toISOString() });
    const [, update] = vi.mocked(AssignmentSubmission.updateOne).mock.lastCall!;
    expect(Object.keys(update!)).toEqual(['$setOnInsert']);
    expect(lastAudit()!.summary).toBe('FE 16기 1차 과제 제출 체크 (수강생11)');

    vi.mocked(AssignmentSubmission.findOne).mockReturnValue(query(null));
    await call(putSubmission, { id: ID, studentId: oid(11) }, { submitted: false });
    expect(lastAudit()!.summary).toBe('FE 16기 1차 과제 제출 체크 해제 (수강생11)');
  });

  it('파일이 있으면 해제 409, 하차 409, 다른 기수 수강생 404', async () => {
    const params = { id: ID, studentId: oid(11) };
    vi.mocked(AssignmentSubmission.findOne).mockReturnValue(
      query(submission(oid(11), { file: FILE })),
    );
    expect((await call(putSubmission, params, { submitted: false })).error.code).toBe(
      'SUBMISSION_HAS_FILE',
    );
    expect(AssignmentSubmission.deleteOne).toHaveBeenCalledWith(
      expect.objectContaining({ 'file.key': { $exists: false } }),
    );
    vi.mocked(Student.findOne).mockReturnValue(query(student(11, 'DROPPED')));
    expect((await call(putSubmission, params, { submitted: true })).error.code).toBe(
      'STUDENT_DROPPED',
    );
    vi.mocked(Student.findOne).mockReturnValue(query(null));
    expect((await call(putSubmission, params, { submitted: true })).status).toBe(404);
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('파일 주소는 5분 뒤 만료되고, 파일이 없으면 404', async () => {
    const params = { id: ID, studentId: oid(11) };
    const { createDownloadUrl } = await import('@/lib/storage');
    vi.mocked(createDownloadUrl).mockResolvedValue('https://r2.example.com/a');
    vi.mocked(AssignmentSubmission.findOne).mockReturnValue(
      query(submission(oid(11), { file: FILE })),
    );
    const before = Date.now();
    const { data } = await call(getFile, params);
    const { expiresAt } = data as { expiresAt: string };
    expect(Math.round((Date.parse(expiresAt) - before) / 60_000)).toBe(5);
    vi.mocked(AssignmentSubmission.findOne).mockReturnValue(query(submission(oid(11))));
    expect((await call(getFile, params)).status).toBe(404);
  });
});

describe('팀 프로젝트 (19번)', () => {
  it('팀이 있는 차수는 삭제 409, 없으면 삭제', async () => {
    vi.mocked(TeamProject.deleteOne).mockResolvedValue({ deletedCount: 0 } as never);
    expect((await call(deleteProject, { id: ID })).error.code).toBe('TEAM_PROJECT_HAS_TEAMS');
    expect(TeamProject.deleteOne).toHaveBeenCalledWith({
      _id: String(ID),
      'teams.0': { $exists: false },
    });
    vi.mocked(TeamProject.deleteOne).mockResolvedValue({ deletedCount: 1 } as never);
    expect((await call(deleteProject, { id: ID })).status).toBe(200);
    expect(lastAudit()!.summary).toBe('FE 16기 2차 프로젝트 삭제');
  });

  it('팀 번호는 가장 큰 번호 + 1, 팀 추가 감사 로그의 targetId는 차수 id', async () => {
    vi.mocked(TeamProject.findById).mockReturnValue(
      query(project([team(TEAM_A, 1, []), team(TEAM_B, 4, [])])),
    );
    const response = await call(postTeam, { id: ID }, teamBody([11, 12]));
    expect(response.status).toBe(201);
    expect(response.data).toMatchObject({
      number: 5,
      progress: 50,
      members: [{ name: '수강생11', role: '팀장', dropped: false }, { name: '수강생12' }],
    });
    expect(lastAudit()).toEqual({
      action: 'TEAM_PROJECT',
      targetId: String(ID),
      summary: 'FE 16기 2차 프로젝트 팀 생성',
    });
  });

  it('다른 팀에 있는 수강생은 409, 자기 팀 수정은 된다', async () => {
    vi.mocked(TeamProject.findById).mockReturnValue(
      query(project([team(TEAM_A, 1, [11]), team(TEAM_B, 2, [12])])),
    );
    for (const [handler, params] of [
      [postTeam, { id: ID }],
      [putTeam, { id: ID, teamId: TEAM_A }],
    ] as const) {
      const response = await call(handler, params, teamBody([11, 12]));
      expect([response.status, response.error.code]).toEqual([409, 'STUDENT_ALREADY_IN_TEAM']);
    }
    expect(TeamProject.findOneAndUpdate).not.toHaveBeenCalled();

    vi.mocked(Student.find).mockReturnValue(query([student(11)]));
    const saved = await call(putTeam, { id: ID, teamId: TEAM_A }, teamBody([11]));
    expect(saved.data).toMatchObject({ id: String(TEAM_A), number: 1, progress: 50 });
  });

  it('하차한 수강생은 이미 그 팀에 있을 때만, 새로 넣거나 다른 팀에서 옮기면 400', async () => {
    vi.mocked(TeamProject.findById).mockReturnValue(
      query(project([team(TEAM_A, 1, [11]), team(TEAM_B, 2, [])])),
    );
    vi.mocked(Student.find).mockReturnValue(query([student(11, 'DROPPED')]));
    const kept = await call(putTeam, { id: ID, teamId: TEAM_A }, teamBody([11]));
    expect(kept.data).toMatchObject({ members: [{ dropped: true }] });

    const invalid = { members: '이 기수의 수강생만 배정할 수 있습니다.' };
    const moved = await call(putTeam, { id: ID, teamId: TEAM_B }, teamBody([11]));
    expect([moved.status, moved.error.fields]).toEqual([400, invalid]);
    vi.mocked(Student.find).mockReturnValue(query([])); // 다른 기수
    const outsider = await call(postTeam, { id: ID }, teamBody([12]));
    expect([outsider.status, outsider.error.fields]).toEqual([400, invalid]);
  });

  it('저장 조건: 그사이 다른 팀에 들어간 수강생이 있으면 저장되지 않게 한다', async () => {
    vi.mocked(Student.find).mockReturnValue(query([student(11)]));
    await call(postTeam, { id: ID }, teamBody([11]));
    expect(vi.mocked(TeamProject.findOneAndUpdate).mock.lastCall![0]).toEqual({
      _id: String(ID),
      'teams.number': { $ne: 1 },
      'teams.members.studentId': { $nin: [oid(11)] },
    });

    vi.mocked(TeamProject.findById).mockReturnValue(query(project([team(TEAM_A, 1, [])])));
    await call(putTeam, { id: ID, teamId: TEAM_A }, teamBody([11]));
    const others = { _id: { $ne: TEAM_A }, 'members.studentId': { $in: [oid(11)] } };
    expect(vi.mocked(TeamProject.findOneAndUpdate).mock.lastCall![0]).toEqual({
      _id: String(ID),
      'teams._id': TEAM_A,
      teams: { $not: { $elemMatch: others } },
    });
  });

  it('저장하는 사이 번호가 겹치면 다시 매기고, 3번 겹치면 500', async () => {
    vi.mocked(Student.find).mockReturnValue(query([student(11)]));
    vi.mocked(TeamProject.findById)
      .mockReturnValueOnce(query(project()))
      .mockReturnValueOnce(query(project([team(TEAM_B, 1, [])])));
    vi.mocked(TeamProject.findOneAndUpdate).mockReturnValueOnce(query(null));
    expect((await call(postTeam, { id: ID }, teamBody([11]))).data).toMatchObject({ number: 2 });

    vi.mocked(TeamProject.findOneAndUpdate).mockClear().mockReturnValue(query(null));
    expect((await call(postTeam, { id: ID }, teamBody([11]))).status).toBe(500);
    expect(TeamProject.findOneAndUpdate).toHaveBeenCalledTimes(3);
  });

  it('없는 팀은 수정·삭제 모두 404', async () => {
    vi.mocked(TeamProject.findOneAndUpdate).mockReturnValue(query(null));
    const params = { id: ID, teamId: TEAM_A };
    expect((await call(putTeam, params, teamBody([]))).status).toBe(404);
    expect((await call(deleteTeam, params)).status).toBe(404);
    expect(recordAudit).not.toHaveBeenCalled();
  });
});

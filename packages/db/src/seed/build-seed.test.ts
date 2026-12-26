import { kstDateToUtc } from '@repo/utils';
import { describe, expect, it } from 'vitest';

import { OperationSettings } from '../models/operation-settings';
import { buildSeed, type SeedDoc } from './build-seed';
import { kstAt } from './helpers';

// 2026-12-09 13:00 KST
const resetAt = new Date('2026-12-09T04:00:00.000Z');
const seed = buildSeed(resetAt);
const c = seed.collections;
const day = (offset: number, hour = 0, minute = 0) => kstAt(resetAt, offset, hour, minute);
const byId = (docs: SeedDoc[]) => new Set(docs.map((d) => String(d._id)));
const count = (docs: SeedDoc[], key: string, value: unknown) =>
  docs.filter((d) => d[key] === value).length;

const [c1, c2, c3, c4, c5, c6, c7] = c.cohorts as [
  SeedDoc,
  SeedDoc,
  SeedDoc,
  SeedDoc,
  SeedDoc,
  SeedDoc,
  SeedDoc,
];

describe('buildSeed 개수 (17번 명세)', () => {
  it('관리자 데모 3, 회원 42', () => {
    expect(seed.adminUsers.map((u) => u.role)).toEqual(['super_admin', 'admin', 'manager']);
    expect(seed.adminUsers.every((u) => u.isDemo)).toBe(true);
    expect(seed.memberUsers).toHaveLength(42);
    expect(seed.memberUsers.filter((u) => u.status === 'BANNED')).toHaveLength(1);
  });

  it('데모 super_admin은 super_admin@example.com, isDemo 회원은 공개 계정 2개뿐', () => {
    expect(seed.adminUsers[0]?.email).toBe('super_admin@example.com');
    expect(seed.memberUsers.filter((u) => u.isDemo).map((u) => u.email)).toEqual([
      'demo-student@example.com',
      'member@example.com',
    ]);
  });

  it('과정 3, 기수 7, 배너 4, 보고서 2, 문의 8', () => {
    expect(c.courses).toHaveLength(3);
    expect(c.cohorts).toHaveLength(7);
    expect(c.banners).toHaveLength(4);
    expect(c.banners!.map((banner) => banner.mobileImageKey)).toEqual(
      [1, 2, 3, 4].map((n) => `seed/banners/mobile-${n}.webp`),
    );
    expect(c.banners!.every((banner) => banner.textColor === 'DARK')).toBe(true);
    expect(c.report_exports).toHaveLength(2);
    expect(c.inquiries).toHaveLength(8);
    expect(count(c.inquiries, 'status', 'OPEN')).toBe(4);
    expect(count(c.inquiries, 'status', 'IN_PROGRESS')).toBe(2);
    expect(count(c.inquiries, 'status', 'ANSWERED')).toBe(2);
  });

  it('강사 이미지: 1명인 기수는 single-(16:9), 2명인 기수는 3:4 키 (17번)', () => {
    const keys = c.cohorts.map((cohort) =>
      (cohort.instructors as { imageKey: string }[]).map((instructor) => instructor.imageKey),
    );
    expect(keys[0]).toEqual(['seed/instructors/0.webp', 'seed/instructors/1.webp']);
    expect(keys[1]).toEqual(['seed/instructors/single-2.webp']);
    for (const cohortKeys of keys) {
      const isSingle = cohortKeys.length === 1;
      expect(cohortKeys.every((key) => key.includes('/single-') === isSingle)).toBe(true);
    }
  });

  it('신청 96: ① 접수 5·검토 중 3·확정 대기 3·수강 확정 2·합격 취소 1·불합격 2, ③에 만료된 확정 대기 1', () => {
    const apps = c.applications.filter((a) => a.cohortId === c1._id);
    expect(c.applications).toHaveLength(96);
    expect(apps).toHaveLength(16);
    expect(
      ['SUBMITTED', 'REVIEWING', 'ACCEPTED', 'CONFIRMED', 'CANCELED', 'REJECTED'].map((status) =>
        count(apps, 'status', status),
      ),
    ).toEqual([5, 3, 3, 2, 1, 2]);
    expect(apps.find((a) => a.status === 'CANCELED')?.cancel).toMatchObject({
      type: 'NO_RESPONSE',
    });
    expect(
      count(
        c.applications.filter((a) => a.cohortId === c3._id),
        'status',
        'ACCEPTED',
      ),
    ).toBe(1);
    expect(c.applications.some((a) => a.cohortId === c2._id)).toBe(false);
  });

  it('수강생은 수강 확정 신청마다 1명이고 전화번호·성별이 있으며, 신청 → 승인 → 확정 → 하차 순서다', () => {
    const confirmed = c.applications.filter((a) => a.status === 'CONFIRMED');
    expect(confirmed).toHaveLength(61);
    expect(confirmed.map((a) => String(a.studentId)).sort()).toEqual(
      c.students.map((s) => String(s._id)).sort(),
    );
    const applicationOf = new Map(confirmed.map((a) => [String(a._id), a]));
    const joinedAt = new Map(seed.memberUsers.map((u) => [String(u._id), u.createdAt]));
    const cohortOf = new Map(c.cohorts.map((cohort) => [cohort._id, cohort]));
    for (const student of c.students) {
      const application = applicationOf.get(String(student.applicationId))!;
      const confirmedAt = application.confirmedAt as Date;
      expect(student.phone).toMatch(/^010\d{8}$/);
      expect(student.gender).toBeDefined();
      expect(student.createdAt).toEqual(confirmedAt);
      expect((application.createdAt as Date) < (application.decidedAt as Date)).toBe(true);
      expect((application.decidedAt as Date) < confirmedAt).toBe(true);
      expect(confirmedAt < (cohortOf.get(student.cohortId as never)!.startDate as Date)).toBe(true);
      if (student.userId) expect(joinedAt.get(String(student.userId))! < confirmedAt).toBe(true);
      const drop = student.drop as { droppedAt: Date } | undefined;
      if (drop) expect(confirmedAt < drop.droppedAt).toBe(true);
    }
  });

  it('③ 수강생 20 (회원 연결 18, DROP 2), ⑤ COMPLETED 15', () => {
    const c3Students = c.students.filter((s) => s.cohortId === c3._id);
    expect(c3Students).toHaveLength(20);
    expect(c3Students.filter((s) => s.userId !== null)).toHaveLength(18);
    expect(
      c3Students.map((s) => (s.drop as { type: string } | undefined)?.type).filter(Boolean),
    ).toEqual(['DROP_OUT', 'PRE_START']);
    const withMemo = c3Students.filter((s) => Array.isArray(s.memos));
    expect(withMemo.map((s) => s.status)).toEqual(['ENROLLED', 'ENROLLED']);
    expect(
      withMemo.flatMap((s) => (s.memos as { content: string }[]).map((m) => m.content)),
    ).toEqual(['노트북 고장으로 대여 장비 사용 중', '다음 주 중 진로 면담 예정']);
    const c5Students = c.students.filter((s) => s.cohortId === c5._id);
    expect(c5Students).toHaveLength(15);
    expect(c5Students.every((s) => s.status === 'COMPLETED')).toBe(true);
  });

  it('하차한 수강생은 하차 이력에도 사유가 있다', () => {
    const droppedStudents = c.students.filter((s) => s.status === 'DROPPED');
    expect(droppedStudents.length).toBeGreaterThan(0);
    for (const student of droppedStudents) {
      const drop = student.drop as { reason: string };
      expect(student.statusHistory).toEqual([
        expect.objectContaining({ to: 'DROPPED', reason: drop.reason }),
      ]);
    }
  });

  it('초대 코드: 확정 대기 유효 3·만료 1, 합격 취소 무효 1, 수강생의 사용됨 46', () => {
    const now = resetAt.getTime();
    const used = c.invite_codes.filter((i) => i.usedAt);
    const unused = c.invite_codes.filter((i) => !i.usedAt && !i.revokedAt);
    expect(c.invite_codes.filter((i) => i.revokedAt)).toHaveLength(1);
    expect(used).toHaveLength(46);
    expect(unused.filter((i) => (i.expiresAt as Date).getTime() > now)).toHaveLength(3);
    expect(unused.filter((i) => (i.expiresAt as Date).getTime() <= now)).toHaveLength(1);
  });

  it('4번 풀스택 배너는 게시된 풀스택 과정 뉴스로 연결된다', () => {
    const news = c.cms_posts.find((p) => `/news/${String(p._id)}` === c.banners[3]?.linkUrl);
    expect(news).toMatchObject({
      type: 'NEWS',
      status: 'PUBLISHED',
      title: '풀스택 개발자 과정이 곧 문을 엽니다',
    });
  });

  it('CMS: NEWS 게시 10·임시 1·숨김 1, INTERVIEW 게시 10·임시 1', () => {
    const of = (type: string, status: string) =>
      c.cms_posts.filter((p) => p.type === type && p.status === status).length;
    expect([of('NEWS', 'PUBLISHED'), of('NEWS', 'DRAFT'), of('NEWS', 'HIDDEN')]).toEqual([
      10, 1, 1,
    ]);
    expect([of('INTERVIEW', 'PUBLISHED'), of('INTERVIEW', 'DRAFT')]).toEqual([10, 1]);
  });

  it('CMS: 숨김 글만 hiddenAt이 있고, 게시 뒤 초기화 전 시각이다 (17번)', () => {
    const hidden = c.cms_posts.filter((p) => p.hiddenAt);
    expect(hidden.map((p) => p.status)).toEqual(['HIDDEN']);
    expect((hidden[0]?.hiddenAt as Date) > (hidden[0]?.publishedAt as Date)).toBe(true);
    expect((hidden[0]?.hiddenAt as Date) < resetAt).toBe(true);
  });

  it('CMS: 인터뷰는 FE 15기는 수료한 뒤, 나머지는 첫 팀 프로젝트가 끝난 뒤에 게시된다 (17번)', () => {
    const firstProjectEnd = (cohortId: unknown) =>
      Math.min(
        ...c.team_projects
          .filter((project) => project.cohortId === cohortId)
          .map((project) => (project.endDate as Date).getTime()),
      );
    const interviews = c.cms_posts.filter(
      (p) => p.type === 'INTERVIEW' && p.status === 'PUBLISHED',
    );
    for (const { cohortId, publishedAt } of interviews) {
      const after =
        cohortId === c5._id ? (c5.endDate as Date).getTime() : firstProjectEnd(cohortId);
      expect((publishedAt as Date).getTime()).toBeGreaterThan(after);
    }
  });

  it('CMS: 인터뷰 기수는 FE 15 5개(임시저장 1), BE 8 3개, FE 16 1개, AI 2 2개이고 본문의 기수와 같다', () => {
    const interviews = c.cms_posts.filter((p) => p.type === 'INTERVIEW');
    for (const [cohort, name, total] of [
      [c5, 'FE 15기', 5],
      [c6, 'BE 8기', 3],
      [c3, 'FE 16기', 1],
      [c7, 'AI 2기', 2],
    ] as const) {
      const posts = interviews.filter((p) => p.cohortId === cohort._id);
      expect(posts).toHaveLength(total);
      expect(posts.every((p) => String(p.contentHtml).includes(name))).toBe(true);
    }
  });

  it('CMS: 인터뷰는 모두 cohortId(카드 기수 뱃지), 뉴스는 없음 (09번)', () => {
    const interviews = c.cms_posts.filter((p) => p.type === 'INTERVIEW');
    const news = c.cms_posts.filter((p) => p.type === 'NEWS');
    expect(interviews.every((p) => p.cohortId)).toBe(true);
    expect(news.some((p) => 'cohortId' in p)).toBe(false);
  });

  it('게시판: 글 15, 탈퇴 작성자 글 1, 숨김 글 1, 댓글 있음', () => {
    expect(c.board_posts).toHaveLength(15);
    expect(count(c.board_posts, 'authorWithdrawn', true)).toBe(1);
    expect(c.board_posts.filter((p) => p.hiddenAt)).toHaveLength(1);
    expect(c.board_comments.length).toBeGreaterThan(20);
  });

  it('신고 4건: 대상이 있고, 신고자는 대상 작성자가 아니며, 승인 대상은 숨김이다 (10번)', () => {
    const targets = new Map([...c.board_posts, ...c.board_comments].map((d) => [String(d._id), d]));
    expect(c.board_reports.map((r) => r.status)).toEqual([
      'PENDING',
      'PENDING',
      'APPROVED',
      'REJECTED',
    ]);
    for (const report of c.board_reports) {
      const target = targets.get(String(report.targetId));
      expect(target).toBeDefined();
      expect(String(target?.authorId)).not.toBe(String(report.reporterId));
      expect(Boolean(report.handledBy)).toBe(report.status !== 'PENDING');
      if (report.status === 'APPROVED') expect(target?.hiddenAt).toBeDefined();
    }
  });

  it('댓글은 평문 content(1~500자)만 있고 contentHtml·imageKeys가 없다 (01번)', () => {
    for (const comment of c.board_comments) {
      expect(typeof comment.content).toBe('string');
      expect((comment.content as string).length).toBeGreaterThan(0);
      expect((comment.content as string).length).toBeLessThanOrEqual(500);
      expect(comment.content).not.toMatch(/<[a-z]/i);
      expect(comment).not.toHaveProperty('contentHtml');
      expect(comment).not.toHaveProperty('imageKeys');
    }
  });

  it('글 본문과 댓글에 자리 표시 문구가 없고, 게시판 본문에 h2·blockquote가 없다 (17번)', () => {
    const texts = [
      ...c.cms_posts.map((p) => p.contentHtml),
      ...c.board_posts.map((p) => p.contentHtml),
      ...c.board_comments.map((comment) => comment.content),
    ];
    expect(texts.every((text) => text && !String(text).includes('본문 예시입니다'))).toBe(true);
    expect(c.board_posts.some((p) => /<(h2|blockquote)/.test(String(p.contentHtml)))).toBe(false);
  });

  it('회원의 글·댓글은 가입한 뒤에 썼다', () => {
    const joinedAt = new Map(seed.memberUsers.map((u) => [String(u._id), u.createdAt]));
    for (const doc of [...c.board_posts, ...c.board_comments]) {
      if (doc.authorWithdrawn) continue;
      const joined = joinedAt.get(String(doc.authorId)) as Date;
      expect((doc.createdAt as Date).getTime()).toBeGreaterThan(joined.getTime());
    }
  });

  it('CMS 글은 imageKeys, 수강생은 infoHistory 배열을 가진다 (01번)', () => {
    expect(c.cms_posts.every((p) => Array.isArray(p.imageKeys))).toBe(true);
    expect(c.students.every((s) => Array.isArray(s.infoHistory))).toBe(true);
  });
});

describe('buildSeed 날짜 규칙', () => {
  it('①② 모집: reset−14d ~ reset+90d, 개강 reset+100d', () => {
    for (const cohort of [c1, c2]) {
      expect(cohort.recruitStartAt).toEqual(day(-14));
      expect(cohort.recruitEndAt).toEqual(day(90, 23, 59));
      expect(cohort.startDate).toEqual(day(100));
    }
    expect(c1.optionsLockedAt).toBeInstanceOf(Date);
    expect(c2.optionsLockedAt).toBeUndefined();
  });

  it('③ 개강 reset−28d, 종료 reset+120d / ④ 모집 시작 reset+30d / ⑤ 종료 reset−30d', () => {
    expect(c3.startDate).toEqual(day(-28));
    expect(c3.endDate).toEqual(day(120));
    expect(c4.recruitStartAt).toEqual(day(30));
    expect(c5.endDate).toEqual(day(-30));
  });

  it('③ CLASS 09:00~18:00 KST가 개강~종료 매일(주말 포함), 휴강 1일', () => {
    const classes = c.schedules.filter((s) => s.type === 'CLASS' && s.cohortId === c3._id);
    expect(classes).toHaveLength(149);
    expect(classes[0]?.startAt).toEqual(day(-28, 9));
    expect(classes[0]?.endAt).toEqual(day(-28, 18));
    expect(classes.filter((s) => s.canceledAt)).toHaveLength(1);
    expect(classes.find((s) => s.canceledAt)?.startAt).toEqual(day(-7, 9));
    expect(c.schedules.filter((s) => s.cohortId === null).length).toBeGreaterThanOrEqual(1);
  });

  it('유효 초대 코드는 승인 시각 + 30d에 만료', () => {
    const valid = c.invite_codes.filter(
      (i) => !i.usedAt && !i.revokedAt && (i.expiresAt as Date) > resetAt,
    );
    expect(valid.every((i) => (i.expiresAt as Date).getTime() === day(28, 15).getTime())).toBe(
      true,
    );
  });
});

describe('buildSeed 출결', () => {
  const statuses = c.attendances.map((a) => a.finalStatus);
  const ratio = (status: string) => statuses.filter((s) => s === status).length / statuses.length;

  it('비율이 대략 맞다 (출석 ~85%, 지각 ~8%)', () => {
    expect(ratio('PRESENT') + ratio('UNCONFIRMED')).toBeGreaterThan(0.78);
    expect(ratio('LATE')).toBeGreaterThan(0.04);
    expect(ratio('LATE')).toBeLessThan(0.13);
    for (const s of ['EARLY_LEAVE', 'ABSENT', 'EXCUSED', 'UNCONFIRMED']) {
      expect(statuses).toContain(s);
    }
  });

  it('⑤ 종료 기수: 월~금 수업과 수강생 15명 전원의 출결이 있고 미확인은 없다', () => {
    const classes = c.schedules.filter((s) => s.type === 'CLASS' && s.cohortId === c5._id);
    const days = classes.map((s) => new Date((s.startAt as Date).getTime() + 9 * 3600_000));
    expect(days.every((d) => d.getUTCDay() >= 1 && d.getUTCDay() <= 5)).toBe(true);
    expect(classes.length).toBeGreaterThan(125);
    const records = c.attendances.filter((a) => a.cohortId === c5._id);
    expect(records).toHaveLength(classes.filter((s) => !s.canceledAt).length * 15);
    expect(records.some((a) => a.finalStatus === 'UNCONFIRMED')).toBe(false);
  });

  it('⑥ BE 8기·⑦ AI 2기: 진행 중이고 어제까지 출결이 있으며 일부만 누적 지각 4회 이상이다', () => {
    for (const cohort of [c6, c7]) {
      expect(cohort.status).toBe('IN_PROGRESS');
      const active = c.students.filter((s) => s.cohortId === cohort._id && s.status === 'ENROLLED');
      expect(active).toHaveLength(11);
      const records = c.attendances.filter((a) => a.cohortId === cohort._id);
      const risky = active.filter(
        (s) => records.filter((a) => a.studentId === s._id && a.finalStatus === 'LATE').length >= 4,
      );
      expect(records.length).toBeGreaterThan(700);
      expect(risky.length).toBeLessThan(active.length / 2);
    }
  });

  it('⑤⑥⑦의 평일 공휴일 수업은 휴강이고, ③은 공휴일도 그대로다 (04번)', () => {
    const kstDate = (s: SeedDoc) =>
      new Date((s.startAt as Date).getTime() + 9 * 3600_000).toISOString().slice(0, 10);
    const ended = c.schedules.filter((s) => s.type === 'CLASS' && s.cohortId === c5._id);
    // 2026-05-13 ~ 2026-11-09 평일 공휴일: 05-25, 06-03, 07-17, 08-17, 09-24, 09-25, 10-05, 10-09
    expect(ended.filter((s) => s.canceledAt).map(kstDate)).toEqual([
      '2026-05-25',
      '2026-06-03',
      '2026-07-17',
      '2026-08-17',
      '2026-09-24',
      '2026-09-25',
      '2026-10-05',
      '2026-10-09',
    ]);
    const ongoing = c.schedules.filter((s) => s.type === 'CLASS' && s.cohortId === c3._id);
    expect(ongoing.find((s) => kstDate(s) === '2026-12-25')?.canceledAt).toBeUndefined();
  });

  it('오늘 출결과 휴강일·DROP 이후 출결이 없다', () => {
    const schedules = new Map(c.schedules.map((s) => [String(s._id), s]));
    const today = day(0).getTime();
    for (const a of c.attendances) {
      const schedule = schedules.get(String(a.scheduleId));
      expect(schedule?.canceledAt).toBeUndefined();
      expect((schedule?.startAt as Date).getTime()).toBeLessThan(today);
    }
    const preStart = c.students.find(
      (s) => (s.drop as { type: string } | undefined)?.type === 'PRE_START',
    );
    expect(c.attendances.some((a) => a.studentId === preStart?._id)).toBe(false);
  });

  it('UNCONFIRMED는 최근 3일에만 있다', () => {
    const schedules = new Map(c.schedules.map((s) => [String(s._id), s]));
    for (const a of c.attendances.filter((x) => x.finalStatus === 'UNCONFIRMED')) {
      const startAt = schedules.get(String(a.scheduleId))?.startAt as Date;
      expect(startAt.getTime()).toBeGreaterThanOrEqual(day(-3).getTime());
      expect(a.checkInAt).toBeInstanceOf(Date);
      expect(a.checkOutAt).toBeUndefined();
    }
  });
});

describe('buildSeed 무결성', () => {
  it('과제 제출·팀 배정: 같은 기수의 하차하지 않은 수강생만, 차수 안에서 한 번만', () => {
    const studentById = new Map(c.students.map((s) => [String(s._id), s]));
    const check = (cohortId: unknown, studentIds: unknown[]) => {
      expect(new Set(studentIds.map(String)).size).toBe(studentIds.length);
      for (const id of studentIds) {
        const student = studentById.get(String(id));
        expect(student?.cohortId).toBe(cohortId);
        expect(student?.status).not.toBe('DROPPED');
      }
    };
    expect(c.assignments).toHaveLength(12);
    expect(c.team_projects).toHaveLength(8);
    for (const assignment of c.assignments) {
      const rows = c.assignment_submissions.filter((s) => s.assignmentId === assignment._id);
      expect(rows.length).toBeGreaterThan(0);
      expect(rows.every((r) => (r.submittedAt as Date) <= resetAt)).toBe(true);
      check(
        assignment.cohortId,
        rows.map((r) => r.studentId),
      );
    }
    for (const project of c.team_projects) {
      const teams = project.teams as { members: { studentId: unknown }[] }[];
      check(
        project.cohortId,
        teams.flatMap((t) => t.members.map((m) => m.studentId)),
      );
    }
  });

  it('감사 로그는 초기화 시각 이전이고 이메일이 없다, 운영 설정은 기본값 1건', () => {
    expect(c.audit_logs).toHaveLength(8);
    expect(c.audit_logs.every((l) => (l.createdAt as Date) <= resetAt)).toBe(true);
    expect(c.audit_logs.some((l) => String(l.summary).includes('@'))).toBe(false);
    expect(c.operation_settings).toHaveLength(1);
    expect(c.operation_settings[0]).toMatchObject({
      attendanceRateMin: 80,
      consecutiveAbsenceAlert: 3,
      lateCountAlert: 4,
    });
  });

  it('역할별 권한은 넣지 않고, 모델도 빈 배열로 채우지 않는다 (21번)', () => {
    expect(c.operation_settings[0]).not.toHaveProperty('rolePermissions');
    expect(new OperationSettings(c.operation_settings[0]).toObject().rolePermissions).toBe(
      undefined,
    );
  });

  it('참조 ID가 모두 실제 문서를 가리킨다', () => {
    const ids = {
      course: byId(c.courses),
      cohort: byId(c.cohorts),
      schedule: byId(c.schedules),
      application: byId(c.applications),
      student: byId(c.students),
      post: byId(c.board_posts),
      member: new Set(seed.memberUsers.map((u) => String(u._id))),
      admin: new Set(seed.adminUsers.map((u) => String(u._id))),
    };
    const expectIn = (set: Set<string>, value: unknown) =>
      expect(set.has(String(value))).toBe(true);

    c.cohorts.forEach((d) => {
      expectIn(ids.course, d.courseId);
      [d.classManagerIds, d.adminIds].flat().forEach((id) => expectIn(ids.admin, id));
    });
    c.applications.forEach((d) => {
      expectIn(ids.cohort, d.cohortId);
      if (d.studentId) expectIn(ids.student, d.studentId);
    });
    c.students.forEach((d) => {
      expectIn(ids.cohort, d.cohortId);
      expectIn(ids.application, d.applicationId);
      if (d.userId) expectIn(ids.member, d.userId);
    });
    c.invite_codes.forEach((d) => expectIn(ids.application, d.applicationId));
    c.attendances.forEach((d) => {
      expectIn(ids.schedule, d.scheduleId);
      expectIn(ids.student, d.studentId);
    });
    c.cms_posts.forEach((d) => expectIn(ids.admin, d.authorId));
    c.board_posts.forEach((d) => d.authorId && expectIn(ids.member, d.authorId));
    c.board_comments.forEach((d) => {
      expectIn(ids.post, d.postId);
      expectIn(ids.member, d.authorId);
    });
  });

  it('unique 키와 닉네임이 겹치지 않는다', () => {
    const unique = (values: unknown[]) => new Set(values.map(String)).size === values.length;
    expect(unique(c.applications.map((a) => `${String(a.cohortId)}:${String(a.email)}`))).toBe(
      true,
    );
    expect(unique(c.invite_codes.map((i) => i.code))).toBe(true);
    expect(unique(c.cohort_qr.map((q) => q.token))).toBe(true);
    expect(unique(c.attendances.map((a) => `${String(a.scheduleId)}:${String(a.studentId)}`))).toBe(
      true,
    );
    expect(unique(seed.memberUsers.map((u) => u.name))).toBe(true);
    expect(unique(seed.memberUsers.map((u) => u.email))).toBe(true);
    expect(
      unique(
        Object.values(c)
          .flat()
          .map((d) => d._id),
      ),
    ).toBe(true);
  });

  it('이메일은 전부 @example.com이다', () => {
    const emails = [
      ...seed.adminUsers.map((u) => u.email),
      ...seed.memberUsers.map((u) => u.email),
      ...c.applications.map((a) => a.email),
      ...c.students.map((s) => s.email),
      ...c.inquiries.map((i) => i.email),
    ];
    expect(emails.every((e) => String(e).endsWith('@example.com'))).toBe(true);
  });

  it('같은 resetAt이면 토큰을 뺀 결과가 같다', () => {
    let n = 0;
    const fixedToken = (length: number) => String(n++).padStart(length, '0');
    const first = JSON.stringify(buildSeed(resetAt, { token: fixedToken }));
    n = 0;
    expect(JSON.stringify(buildSeed(resetAt, { token: fixedToken }))).toBe(first);
  });
});

describe('buildSeed 초대 코드·QR 토큰', () => {
  const BASE62 = /^[0-9A-Za-z]+$/;

  it('초대 코드는 base62 24자, QR 토큰은 base62 32자', () => {
    expect(
      c.invite_codes.every((i) => BASE62.test(String(i.code)) && String(i.code).length === 24),
    ).toBe(true);
    expect(
      c.cohort_qr.every((q) => BASE62.test(String(q.token)) && String(q.token).length === 32),
    ).toBe(true);
  });

  it('실행할 때마다 새로 만들어진다(코드로 계산할 수 없다)', () => {
    const again = buildSeed(resetAt).collections;
    const codes = new Set(c.invite_codes.map((i) => i.code));
    const tokens = new Set(c.cohort_qr.map((q) => q.token));
    expect(again.invite_codes.some((i) => codes.has(i.code))).toBe(false);
    expect(again.cohort_qr.some((q) => tokens.has(q.token))).toBe(false);
  });

  it('_id는 실행마다 같다(관리자 계정 upsert·참조 유지)', () => {
    const again = buildSeed(resetAt);
    expect(again.adminUsers.map((u) => String(u._id))).toEqual(
      seed.adminUsers.map((u) => String(u._id)),
    );
    expect(again.collections.invite_codes.map((i) => String(i._id))).toEqual(
      c.invite_codes.map((i) => String(i._id)),
    );
  });
});

describe('schedules source (04번 수업 일정 자동 생성)', () => {
  const schedules = c.schedules;
  const classes = schedules.filter((s) => s.type === 'CLASS');

  it('CLASS 일정은 모두 AUTO이고 기수(③·⑤·⑥·⑦)마다 recurrenceId 하나로 묶인다', () => {
    expect(classes.length).toBeGreaterThan(0);
    expect(classes.every((s) => s.source === 'AUTO')).toBe(true);
    expect(new Set(classes.map((s) => String(s.recurrenceId))).size).toBe(4);
  });

  it('초기화 요일과 관계없이 이번 주(월~일)에 주요 일정이 3개 이상 있다 (17번)', () => {
    for (let offset = 0; offset < 7; offset += 1) {
      const reset = new Date(resetAt.getTime() + offset * 86_400_000);
      const weekday = new Date(reset.getTime() + 9 * 3600_000).getUTCDay();
      const monday = kstAt(reset, -((weekday + 6) % 7)).getTime();
      const major = buildSeed(reset).collections.schedules.filter((s) => {
        const start = (s.startAt as Date).getTime();
        return s.type !== 'CLASS' && start >= monday && start < monday + 7 * 86_400_000;
      });
      expect(major.length).toBeGreaterThanOrEqual(3);
      expect(major.some((s) => s.type === 'LEAVE' && s.adminUserId && !('title' in s))).toBe(true);
    }
  });

  it('CLASS가 아닌 일정은 MANUAL이다', () => {
    const others = schedules.filter((s) => s.type !== 'CLASS');
    expect(others.length).toBeGreaterThan(0);
    expect(others.every((s) => s.source === 'MANUAL' && s.recurrenceId === undefined)).toBe(true);
  });
});

it.each([
  ['2026-12-26', '2026-12-01', '2026-12-31'],
  // 3일 전이 지난달이면 지난달
  ['2027-03-02', '2027-02-01', '2027-02-28'],
])('월별 출결 기록의 기간은 내보낸 달의 1일 ~ 말일 (%s 초기화)', (resetDate, from, to) => {
  const { collections } = buildSeed(new Date(`${resetDate}T13:00:00+09:00`));
  const record = collections.report_exports!.find((item) => item.type === 'MONTHLY_ATTENDANCE')!;
  expect([record.periodFrom, record.periodTo]).toEqual([kstDateToUtc(from), kstDateToUtc(to)]);
});

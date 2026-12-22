import { utcToKstDate } from '@repo/utils';
import type { Types } from 'mongoose';

import type {
  AdminRole,
  ApplicationStatus,
  AttendanceFinalStatus,
  AuditAction,
  ConsentKind,
  InquiryStatus,
} from '../constants/enums';
import { KOREAN_HOLIDAYS } from '../constants/holidays';
import { LEGAL_VERSIONS } from '../constants/legal';
import { DEFAULT_OPERATION_SETTINGS } from '../constants/limits';
import { SEED_ADMIN_ACCOUNTS, SEED_MEMBER_ACCOUNTS } from './data/accounts';
import {
  ASSIGNMENT_TITLES,
  AUTHOR_NICKNAMES,
  BANNERS,
  BOARD_BODIES,
  BOARD_COMMENTS,
  BOARD_REPORTS,
  BOARD_TITLES,
  COMMON_HOLIDAYS,
  COURSES,
  INQUIRIES,
  INSTRUCTORS,
  INTERVIEW_BODIES,
  INTERVIEW_TITLES,
  NEWS_BODIES,
  NEWS_TITLES,
  PERSON_NAMES,
  PROJECT_SCHEDULES,
  SAMPLE_ESSAY,
  SPECIAL_SCHEDULES,
  TEAM_IDEAS,
  TEAM_MEMO,
  TEAM_ROLES,
} from './data/texts';
import {
  addDays,
  addMinutes,
  createRandom,
  kstAt,
  kstWeekday,
  randomToken,
  seedId,
  type SeedRandom,
} from './helpers';
import { SAMPLE_ASSIGNMENT_PDF, SAMPLE_PORTFOLIO_PDF } from './sample-pdf';

// 17번 명세 "시드 데이터 목록"을 resetAt 기준 상대 날짜로 만든다. DB에 접근하지 않는 순수 함수.
// 데모 초기화(17번, 프로젝트 후반)에서 그대로 재사용한다.

export type SeedDoc = { _id: Types.ObjectId; [key: string]: unknown };

export type SeedAuthUser = {
  _id: Types.ObjectId;
  email: string;
  name: string;
  createdAt: Date;
  /** 관리자 */
  role?: AdminRole;
  isDemo?: boolean;
  /** 회원 */
  status?: 'ACTIVE' | 'BANNED';
  ban?: { reason: string; bannedBy: Types.ObjectId; bannedAt: Date };
  consents?: { kind: ConsentKind; version: string; agreedAt: Date }[];
};

export type SeedData = {
  adminUsers: SeedAuthUser[];
  memberUsers: SeedAuthUser[];
  collections: {
    courses: SeedDoc[];
    cohorts: SeedDoc[];
    schedules: SeedDoc[];
    applications: SeedDoc[];
    students: SeedDoc[];
    invite_codes: SeedDoc[];
    cohort_qr: SeedDoc[];
    attendances: SeedDoc[];
    banners: SeedDoc[];
    cms_posts: SeedDoc[];
    board_posts: SeedDoc[];
    board_comments: SeedDoc[];
    board_reports: SeedDoc[];
    inquiries: SeedDoc[];
    report_exports: SeedDoc[];
    assignments: SeedDoc[];
    assignment_submissions: SeedDoc[];
    team_projects: SeedDoc[];
    audit_logs: SeedDoc[];
    operation_settings: SeedDoc[];
  };
};

const RANDOM_SEED = 20261209;

const consent = (kind: ConsentKind, agreedAt: Date) => ({
  kind,
  version: LEGAL_VERSIONS[kind],
  agreedAt,
});

const pick = <T>(list: readonly T[], index: number): T => list[index % list.length] as T;

const email = (local: string) => `${local}@example.com`;

const phone = (n: number) => `010-0000-${String(1000 + n).slice(-4)}`;

export type BuildSeedOptions = {
  /** 초대 코드·QR 토큰 생성기. 기본값은 crypto.randomBytes(실행마다 다른 값). 테스트에서만 바꾼다 */
  token?: (length: number) => string;
};

export const buildSeed = (
  resetAt: Date,
  { token = randomToken }: BuildSeedOptions = {},
): SeedData => {
  const random = createRandom(RANDOM_SEED);
  const at = (dayOffset: number, hour = 0, minute = 0) => kstAt(resetAt, dayOffset, hour, minute);

  // ── 관리자 데모 계정 (지우지 않고 초기화 때 원래 상태로 덮어씀) ─────────
  const adminUsers: SeedAuthUser[] = SEED_ADMIN_ACCOUNTS.map(
    ({ role, email: adminEmail, name }) => ({
      _id: seedId(`admin:${role}`),
      email: adminEmail,
      name,
      role,
      isDemo: true,
      createdAt: at(-120),
    }),
  );
  const superAdminId = adminUsers[0]!._id;
  const adminId = adminUsers[1]!._id;
  const managerId = adminUsers[2]!._id;

  // ── 회원 ──────────────────────────────────────────────────────────
  const memberConsents = (agreedAt: Date) =>
    (['TERMS', 'PRIVACY', 'AGE_14'] as const).map((kind) => consent(kind, agreedAt));
  // isDemo: 접속 정보를 공개하는 회원 계정(demo-student, member)만 true. 변경·탈퇴가 막힌다(02·10번).
  const member = (
    label: string,
    memberEmail: string,
    name: string,
    joinedDay: number,
    isDemo = false,
  ) => ({
    _id: seedId(`member:${label}`),
    email: memberEmail,
    name,
    isDemo,
    status: 'ACTIVE' as const,
    consents: memberConsents(at(joinedDay)),
    createdAt: at(joinedDay),
  });

  const { demoStudent, general, banned } = SEED_MEMBER_ACCOUNTS;
  const demoStudentUser = member('demo-student', demoStudent.email, demoStudent.name, -40, true);
  const generalUser = member('general', general.email, general.name, -40, true);
  const authorUsers = AUTHOR_NICKNAMES.map((nickname, i) =>
    member(`author-${i}`, email(`author${String(i + 1).padStart(2, '0')}`), nickname, -38 + i),
  );
  const bannedUser: SeedAuthUser = {
    ...member('banned', banned.email, banned.name, -25),
    status: 'BANNED',
    ban: { reason: '게시판 운영 정책 위반(도배)', bannedBy: adminId, bannedAt: at(-5) },
  };
  // ⑥ BE 8기 · ⑦ AI 2기의 인증 수강생 10명씩
  const classmates = (prefix: string, joinedDay: number) =>
    Array.from({ length: 10 }, (_, i) => {
      const no = String(i + 1).padStart(2, '0');
      const local = `${prefix}-student${no}`;
      return member(local, email(local), `${prefix}수강생${no}`, joinedDay);
    });
  const beUsers = classmates('be', -155);
  const aiUsers = classmates('ai', -105);
  const memberUsers: SeedAuthUser[] = [
    demoStudentUser,
    generalUser,
    ...authorUsers,
    ...beUsers,
    ...aiUsers,
    bannedUser,
  ];

  // ── 과정 ──────────────────────────────────────────────────────────
  const courses: SeedDoc[] = COURSES.map((course, i) => ({
    _id: seedId(`course:${course.code}`),
    ...course,
    // 파일은 QA 때 올린다(17번). 강사 이미지와 같은 방식
    thumbnailKey: `seed/courses/${i}.webp`,
    order: i,
    isVisible: true,
    createdAt: at(-365),
  }));
  const [fe, be, ai] = courses as [SeedDoc, SeedDoc, SeedDoc];

  // ── 기수 ① ~ ⑦ ───────────────────────────────────────────────────
  const classTime = { days: ['MON', 'TUE', 'WED', 'THU', 'FRI'], start: '09:00', end: '18:00' };
  const instructors = (offset: number, count: number) =>
    Array.from({ length: count }, (_, i) => ({
      name: pick(INSTRUCTORS, offset + i),
      // 1명은 16:9, 2명은 3:4라 파일이 다르다(17번)
      imageKey: `seed/instructors/${count === 1 ? 'single-' : ''}${(offset + i) % INSTRUCTORS.length}.webp`,
      order: i,
    }));
  const cohort = (label: string, fields: Record<string, unknown>): SeedDoc => ({
    _id: seedId(`cohort:${label}`),
    classTime,
    classManagerIds: [managerId],
    adminIds: [adminId],
    ...fields,
  });

  const firstApplicationAt = at(-10, 10);
  // ① 모집 중: 신청 있음, 옵션 잠김
  const c1 = cohort('1', {
    courseId: fe._id,
    number: 17,
    name: 'FE 17기',
    capacity: 100,
    recruitStartAt: at(-14),
    recruitEndAt: at(90, 23, 59),
    startDate: at(100),
    endDate: at(280),
    status: 'RECRUITING',
    instructors: instructors(0, 2),
    options: { portfolio: 'REQUIRED', essay: 'OPTIONAL' },
    optionsLockedAt: firstApplicationAt,
  });
  // ② 모집 중: 신청 없음, 옵션 잠기지 않음
  const c2 = cohort('2', {
    courseId: be._id,
    number: 9,
    name: 'BE 9기',
    capacity: 30,
    recruitStartAt: at(-14),
    recruitEndAt: at(90, 23, 59),
    startDate: at(100),
    endDate: at(280),
    status: 'RECRUITING',
    instructors: instructors(2, 1),
    options: { portfolio: 'OPTIONAL', essay: 'OFF' },
  });
  // ③ 진행 중 (주말 포함 매일 수업)
  const c3 = cohort('3', {
    courseId: fe._id,
    number: 16,
    name: 'FE 16기',
    capacity: 30,
    recruitStartAt: at(-90),
    recruitEndAt: at(-40, 23, 59),
    startDate: at(-28),
    endDate: at(120),
    status: 'IN_PROGRESS',
    classTime: { ...classTime, days: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] },
    instructors: instructors(1, 2),
    options: { portfolio: 'OPTIONAL', essay: 'OPTIONAL' },
    optionsLockedAt: at(-85),
  });
  // ④ 모집 예정
  const c4 = cohort('4', {
    courseId: ai._id,
    number: 3,
    name: 'AI 3기',
    capacity: 25,
    recruitStartAt: at(30),
    recruitEndAt: at(120, 23, 59),
    startDate: at(130),
    endDate: at(310),
    status: 'RECRUITING',
    instructors: instructors(3, 2),
    options: { portfolio: 'OFF', essay: 'REQUIRED' },
  });
  // ⑤ 종료
  const c5 = cohort('5', {
    courseId: fe._id,
    number: 15,
    name: 'FE 15기',
    capacity: 30,
    recruitStartAt: at(-280),
    recruitEndAt: at(-220, 23, 59),
    startDate: at(-210),
    endDate: at(-30),
    status: 'ENDED',
    instructors: instructors(4, 1),
    options: { portfolio: 'OFF', essay: 'OPTIONAL' },
    optionsLockedAt: at(-275),
  });
  // ⑥·⑦ 진행 중: 과정별 월별 출석률 그래프에 BE·AI 선이 나오게 한다(17번, PM 2026-12-16)
  const c6 = cohort('6', {
    courseId: be._id,
    number: 8,
    name: 'BE 8기',
    capacity: 20,
    recruitStartAt: at(-220),
    recruitEndAt: at(-160, 23, 59),
    startDate: at(-150),
    endDate: at(30),
    status: 'IN_PROGRESS',
    instructors: instructors(2, 1),
    options: { portfolio: 'OPTIONAL', essay: 'OFF' },
    optionsLockedAt: at(-215),
  });
  const c7 = cohort('7', {
    courseId: ai._id,
    number: 2,
    name: 'AI 2기',
    capacity: 15,
    recruitStartAt: at(-170),
    recruitEndAt: at(-110, 23, 59),
    startDate: at(-100),
    endDate: at(80),
    status: 'IN_PROGRESS',
    instructors: instructors(3, 2),
    options: { portfolio: 'OFF', essay: 'REQUIRED' },
    optionsLockedAt: at(-165),
  });
  const cohorts = [c1, c2, c3, c4, c5, c6, c7];

  // ── 일정 ──────────────────────────────────────────────────────────
  const CANCELED_DAY = -7;
  // 04번 수업 일정 자동 생성: 교육 기간 × 수업 요일(③은 매일, ⑤⑥⑦은 월~금)의 CLASS 일정을 AUTO로 만들고 기수마다 recurrenceId로 묶는다.
  const classRecurrenceId = seedId('recurrence:c3-class');
  const classSchedules: SeedDoc[] = [];
  for (let day = -28; day <= 120; day += 1) {
    classSchedules.push({
      _id: seedId(`schedule:class:${day}`),
      cohortId: c3._id,
      type: 'CLASS',
      title: 'FE 16기 정규 수업',
      startAt: at(day, 9),
      endAt: at(day, 18),
      recurrenceId: classRecurrenceId,
      source: 'AUTO',
      ...(day === CANCELED_DAY ? { canceledAt: at(CANCELED_DAY - 3, 10) } : {}),
    });
  }
  // ⑤ 종료 기수도 기수 상세·월별 출석률을 볼 수 있게 교육 기간 전체를 넣는다(17번, PM 2026-12-15)
  // 04번 공휴일: ⑤⑥⑦의 공휴일 수업은 휴강으로 만든다(출결도 없음). ③은 예외로 그대로 둔다(17번, 2026-12-16)
  const weekdayClasses = (label: string, cohortDoc: SeedDoc, from: number, to: number) => {
    const docs: SeedDoc[] = [];
    for (let day = from; day <= to; day += 1) {
      const weekday = kstWeekday(resetAt, day);
      if (weekday === 0 || weekday === 6) continue;
      docs.push({
        _id: seedId(`schedule:${label}-class:${day}`),
        cohortId: cohortDoc._id,
        type: 'CLASS',
        title: `${String(cohortDoc.name)} 정규 수업`,
        startAt: at(day, 9),
        endAt: at(day, 18),
        recurrenceId: seedId(`recurrence:${label}-class`),
        source: 'AUTO',
        ...(KOREAN_HOLIDAYS[utcToKstDate(at(day))] ? { canceledAt: resetAt } : {}),
      });
    }
    return docs;
  };
  const endedClassSchedules = weekdayClasses('c5', c5, -210, -30);
  const beClassSchedules = weekdayClasses('c6', c6, -150, 30);
  const aiClassSchedules = weekdayClasses('c7', c7, -100, 80);
  // 초기화 요일과 관계없이 이번 주(월~일) 주요 일정이 3개 이상 보이게 한다
  const monday = -((kstWeekday(resetAt, 0) + 6) % 7);
  const thisWeekSchedules: SeedDoc[] = [
    { type: 'LEAVE', cohortId: null, adminUserId: adminId, day: 2, from: 9, to: 18 },
    { type: 'SPECIAL', title: '채용 연계 기업 설명회', cohortId: null, day: 3, from: 14, to: 16 },
    { type: 'PROJECT', title: '팀 프로젝트 멘토링', cohortId: c3._id, day: 4, from: 15, to: 17 },
  ].map(({ day, from, to, ...fields }, i) => ({
    _id: seedId(`schedule:this-week:${i}`),
    ...fields,
    startAt: at(monday + day, from),
    endAt: at(monday + day, to),
    source: 'MANUAL',
  }));
  const extraSchedules: SeedDoc[] = [
    ...thisWeekSchedules,
    ...SPECIAL_SCHEDULES.map((title, i) => ({
      _id: seedId(`schedule:special:${i}`),
      cohortId: c3._id,
      type: 'SPECIAL',
      title,
      startAt: at(-20 + i * 14, 19),
      endAt: at(-20 + i * 14, 21),
      source: 'MANUAL',
    })),
    ...PROJECT_SCHEDULES.map((title, i) => ({
      _id: seedId(`schedule:project:${i}`),
      cohortId: c3._id,
      type: 'PROJECT',
      title,
      startAt: at(-3 + i * 21, 14),
      endAt: at(-3 + i * 21, 17),
      source: 'MANUAL',
    })),
    ...COMMON_HOLIDAYS.map((title, i) => ({
      _id: seedId(`schedule:holiday:${i}`),
      cohortId: null,
      type: 'HOLIDAY',
      title,
      startAt: at(10 + i * 30),
      endAt: at(10 + i * 30, 23, 59),
      source: 'MANUAL',
    })),
  ];
  const schedules = [
    ...classSchedules,
    ...endedClassSchedules,
    ...beClassSchedules,
    ...aiClassSchedules,
    ...extraSchedules,
  ];

  // ── 신청 · 수강생 · 초대 코드 ──────────────────────────────────────
  let nameIndex = 0;
  const nextName = () => pick(PERSON_NAMES, nameIndex++);
  const applications: SeedDoc[] = [];
  const students: SeedDoc[] = [];
  const inviteCodes: SeedDoc[] = [];

  const addApplication = (label: string, fields: Record<string, unknown>): SeedDoc => {
    const doc: SeedDoc = { _id: seedId(`application:${label}`), ...fields };
    applications.push(doc);
    return doc;
  };

  // ① SUBMITTED 5 · REVIEWING 3 (포트폴리오 + 자소서), ACCEPTED 2, REJECTED 2
  const c1Statuses: ApplicationStatus[] = [
    ...Array<ApplicationStatus>(5).fill('SUBMITTED'),
    ...Array<ApplicationStatus>(3).fill('REVIEWING'),
    'ACCEPTED',
    'ACCEPTED',
    'REJECTED',
    'REJECTED',
  ];
  c1Statuses.forEach((status, i) => {
    const createdAt = i === 0 ? firstApplicationAt : at(-10 + (i % 10), 10 + (i % 8));
    const name = nextName();
    const decided = status === 'ACCEPTED' || status === 'REJECTED';
    const appDoc = addApplication(`c1:${i}`, {
      cohortId: c1._id,
      name,
      email: email(`applicant${String(i + 1).padStart(2, '0')}`),
      // 파일은 pnpm seed가 비공개 버킷에 올린다(seed-files.ts)
      portfolio: {
        key: `applications/seed-portfolio-${i + 1}.pdf`,
        fileName: `포트폴리오_${name}.pdf`,
        size: SAMPLE_PORTFOLIO_PDF.length,
        mime: 'application/pdf',
        ...(decided ? { deletedAt: at(-2, 15) } : {}),
      },
      essay: SAMPLE_ESSAY,
      status,
      consent: consent('APPLICATION', createdAt),
      createdAt,
      ...(status === 'REVIEWING' ? { reviewedBy: adminId, reviewedAt: at(0, 0, 30) } : {}),
      ...(decided ? { decidedBy: adminId, decidedAt: at(-2, 15) } : {}),
    });
    if (status === 'ACCEPTED') {
      const studentId = seedId(`student:c1:${i}`);
      appDoc.studentId = studentId;
      students.push({
        _id: studentId,
        cohortId: c1._id,
        applicationId: appDoc._id,
        name,
        email: appDoc.email,
        userId: null,
        status: 'ENROLLED',
        statusHistory: [],
        infoHistory: [],
        createdAt: at(-2, 15),
      });
    }
  });

  // ③ 20명: 인증 14(데모 수강생 + 작성자 13), 미인증 3(유효 코드), 만료 코드 1, DROP 2
  const c3Linked = [demoStudentUser, ...authorUsers];
  type C3Kind = 'LINKED' | 'VALID_CODE' | 'EXPIRED_CODE' | 'DROP_OUT' | 'PRE_START';
  const c3Kinds: C3Kind[] = [
    ...Array<C3Kind>(c3Linked.length).fill('LINKED'),
    'VALID_CODE',
    'VALID_CODE',
    'VALID_CODE',
    'EXPIRED_CODE',
    'DROP_OUT',
    'PRE_START',
  ];
  const c3Students: SeedDoc[] = [];
  c3Kinds.forEach((kind, i) => {
    const linkedUser = kind === 'LINKED' ? c3Linked[i] : undefined;
    const name = nextName();
    const studentEmail = linkedUser
      ? linkedUser.email
      : email(`student${String(i + 1).padStart(2, '0')}`);
    const appDoc = addApplication(`c3:${i}`, {
      cohortId: c3._id,
      name,
      email: studentEmail,
      essay: SAMPLE_ESSAY,
      status: 'ACCEPTED',
      decidedBy: adminId,
      decidedAt: at(-38, 11),
      consent: consent('APPLICATION', at(-85 + i, 10)),
      createdAt: at(-85 + i, 10),
    });
    const studentId = seedId(`student:c3:${i}`);
    appDoc.studentId = studentId;
    const linkedAt = at(-27 + (i % 5), 20);
    const student: SeedDoc = {
      _id: studentId,
      cohortId: c3._id,
      applicationId: appDoc._id,
      name,
      email: studentEmail,
      userId: linkedUser ? linkedUser._id : null,
      status: 'ENROLLED',
      statusHistory: [],
      infoHistory: [],
      createdAt: at(-38, 11),
    };
    if (linkedUser) {
      Object.assign(student, {
        phone: phone(i),
        gender: i % 2 === 0 ? 'MALE' : 'FEMALE',
        linkedAt,
        linkConsent: consent('LINK', linkedAt),
      });
      inviteCodes.push({
        _id: seedId(`invite:c3:${i}`),
        code: token(24),
        studentId,
        cohortId: c3._id,
        expiresAt: addDays(at(-38, 11), 30),
        usedAt: linkedAt,
        usedBy: linkedUser._id,
        createdAt: at(-38, 11),
      });
    }
    if (kind === 'VALID_CODE') {
      inviteCodes.push({
        _id: seedId(`invite:c3:${i}`),
        code: token(24),
        studentId,
        cohortId: c3._id,
        expiresAt: at(30),
        createdAt: at(0),
      });
    }
    if (kind === 'EXPIRED_CODE') {
      inviteCodes.push({
        _id: seedId(`invite:c3:${i}`),
        code: token(24),
        studentId,
        cohortId: c3._id,
        expiresAt: at(-1),
        createdAt: at(-31),
      });
    }
    if (kind === 'DROP_OUT' || kind === 'PRE_START') {
      const droppedAt = kind === 'DROP_OUT' ? at(-10, 17) : at(-30, 11);
      Object.assign(student, {
        status: 'DROPPED',
        drop: {
          type: kind,
          reason: kind === 'DROP_OUT' ? '개인 사정(취업)' : '개강 전 수강 취소',
          droppedBy: adminId,
          droppedAt,
        },
        statusHistory: [{ from: 'ENROLLED', to: 'DROPPED', by: adminId, at: droppedAt }],
      });
    }
    students.push(student);
    c3Students.push(student);
  });
  // ③ 재적 수강생 2명에게 관리자 메모 1건씩 (17번 7번 행, 2026-12-16)
  ['노트북 고장으로 대여 장비 사용 중', '다음 주 중 진로 면담 예정'].forEach((content, i) => {
    c3Students[i]!.memos = [
      { _id: seedId(`memo:c3:${i}`), content, by: adminId, at: at(-3 + i, 10) },
    ];
  });

  // ⑤ COMPLETED 15명
  const c5Students: SeedDoc[] = [];
  for (let i = 0; i < 15; i += 1) {
    const name = nextName();
    const appDoc = addApplication(`c5:${i}`, {
      cohortId: c5._id,
      name,
      email: email(`alumni${String(i + 1).padStart(2, '0')}`),
      status: 'ACCEPTED',
      decidedBy: adminId,
      decidedAt: at(-218, 11),
      consent: consent('APPLICATION', at(-270 + i, 10)),
      createdAt: at(-270 + i, 10),
    });
    const studentId = seedId(`student:c5:${i}`);
    appDoc.studentId = studentId;
    c5Students.push({
      _id: studentId,
      cohortId: c5._id,
      applicationId: appDoc._id,
      name,
      email: appDoc.email,
      userId: null,
      status: 'COMPLETED',
      statusHistory: [{ from: 'ENROLLED', to: 'COMPLETED', by: adminId, at: at(-30, 18) }],
      infoHistory: [],
      createdAt: at(-218, 11),
    });
  }
  students.push(...c5Students);

  // ⑥·⑦ 12명씩: 인증 10, 미인증 1(유효 코드), DROP_OUT 1
  const addOngoingStudents = (
    label: string,
    cohortDoc: SeedDoc,
    users: SeedAuthUser[],
    startDay: number,
  ) =>
    Array.from({ length: 12 }, (_, i) => {
      const linkedUser = users[i];
      const name = nextName();
      const appliedAt = at(startDay - 60 + i, 10);
      const acceptedAt = at(startDay - 9, 11);
      const studentEmail = linkedUser?.email ?? email(`${label}-student${i + 1}`);
      const studentId = seedId(`student:${label}:${i}`);
      const appDoc = addApplication(`${label}:${i}`, {
        cohortId: cohortDoc._id,
        name,
        email: studentEmail,
        status: 'ACCEPTED',
        decidedBy: adminId,
        decidedAt: acceptedAt,
        studentId,
        consent: consent('APPLICATION', appliedAt),
        createdAt: appliedAt,
      });
      const linkedAt = at(startDay, 8, 30);
      const droppedAt = at(startDay + 40, 17);
      inviteCodes.push({
        _id: seedId(`invite:${label}:${i}`),
        code: token(24),
        studentId,
        cohortId: cohortDoc._id,
        ...(linkedUser
          ? {
              expiresAt: addDays(acceptedAt, 30),
              usedAt: linkedAt,
              usedBy: linkedUser._id,
              createdAt: acceptedAt,
            }
          : i === 10
            ? { expiresAt: at(30), createdAt: at(0) }
            : { expiresAt: addDays(acceptedAt, 30), revokedAt: droppedAt, createdAt: acceptedAt }),
      });
      const student: SeedDoc = {
        _id: studentId,
        cohortId: cohortDoc._id,
        applicationId: appDoc._id,
        name,
        email: studentEmail,
        userId: linkedUser?._id ?? null,
        status: i === 11 ? 'DROPPED' : 'ENROLLED',
        statusHistory:
          i === 11 ? [{ from: 'ENROLLED', to: 'DROPPED', by: adminId, at: droppedAt }] : [],
        infoHistory: [],
        createdAt: acceptedAt,
        ...(linkedUser
          ? {
              phone: phone(100 + students.length + i),
              gender: i % 2 === 0 ? 'FEMALE' : 'MALE',
              linkedAt,
              linkConsent: consent('LINK', linkedAt),
            }
          : {}),
        ...(i === 11
          ? {
              drop: {
                type: 'DROP_OUT',
                reason: '개인 사정(이사)',
                droppedBy: adminId,
                droppedAt,
              },
            }
          : {}),
      };
      return student;
    });
  const c6Students = addOngoingStudents('c6', c6, beUsers, -150);
  students.push(...c6Students);
  const c7Students = addOngoingStudents('c7', c7, aiUsers, -100);
  students.push(...c7Students);

  // ③·⑤·⑥·⑦ 불합격 5건씩: 기수 상세의 지원 내역용
  for (const { label, cohortId, appliedDay, decidedDay } of [
    { label: 'c3', cohortId: c3._id, appliedDay: -70, decidedDay: -38 },
    { label: 'c5', cohortId: c5._id, appliedDay: -250, decidedDay: -218 },
    { label: 'c6', cohortId: c6._id, appliedDay: -190, decidedDay: -159 },
    { label: 'c7', cohortId: c7._id, appliedDay: -140, decidedDay: -109 },
  ]) {
    for (let i = 0; i < 5; i += 1) {
      const createdAt = at(appliedDay + i, 14);
      addApplication(`${label}:rejected:${i}`, {
        cohortId,
        name: nextName(),
        email: email(`${label}-rejected${i + 1}`),
        status: 'REJECTED',
        decidedBy: adminId,
        decidedAt: at(decidedDay, 11),
        consent: consent('APPLICATION', createdAt),
        createdAt,
      });
    }
  }

  // ── 기수 QR (기수마다 1개) ─────────────────────────────────────────
  const cohortQr = cohorts.map((c) => ({
    _id: seedId(`qr:${String(c._id)}`),
    cohortId: c._id,
    token: token(32),
    createdAt: at(-90),
  }));

  // ── 출결: ③의 지난 4주(오늘은 비워 둠), ⑤의 교육 기간 전체, ⑥·⑦의 어제까지 ────────────
  const ongoingAttendances = buildAttendances({
    random,
    at,
    students: c3Students,
    schedules: classSchedules.filter(
      (s) => !s.canceledAt && (s.startAt as Date).getTime() < at(0).getTime(),
    ),
    cohortId: c3._id,
    adminId,
  });
  const attendances = [
    ...ongoingAttendances,
    ...buildAttendances({
      random,
      at,
      students: c5Students,
      schedules: endedClassSchedules.filter((s) => !s.canceledAt),
      cohortId: c5._id,
      adminId,
    }),
    ...[
      { students: c6Students, schedules: beClassSchedules, cohortId: c6._id },
      { students: c7Students, schedules: aiClassSchedules, cohortId: c7._id },
    ].flatMap((ongoing) =>
      buildAttendances({
        random,
        at,
        ...ongoing,
        schedules: ongoing.schedules.filter((s) => !s.canceledAt && (s.startAt as Date) < at(0)),
        adminId,
        statusLimits: LONG_COURSE_LIMITS,
      }),
    ),
  ];

  // ── 수업 과제 · 팀 프로젝트 (19번) ─────────────────────────────────
  const assignments: SeedDoc[] = [];
  const assignmentSubmissions: SeedDoc[] = [];
  const teamProjects: SeedDoc[] = [];
  const addCoursework = (
    label: string,
    cohortDoc: SeedDoc,
    cohortStudents: SeedDoc[],
    // missing: 앞에서부터 제출하지 않은 인원
    tasks: { dueDay: number; missing: number }[],
    projects: { startDay: number; endDay: number; progress: number[] }[],
  ) => {
    const members = cohortStudents.filter((s) => s.status !== 'DROPPED');
    tasks.forEach(({ dueDay, missing }, taskIndex) => {
      const round = taskIndex + 1;
      const assignmentId = seedId(`assignment:${label}:${round}`);
      assignments.push({
        _id: assignmentId,
        cohortId: cohortDoc._id,
        round,
        title: pick(ASSIGNMENT_TITLES, taskIndex),
        description: '저장소 주소와 실행 화면을 함께 제출해 주세요.',
        dueAt: at(dueDay, 23, 59),
        createdAt: at(dueDay - 10, 10),
      });
      const submittedAt = at(Math.min(dueDay, -1), 17);
      members.slice(missing).forEach((student, i) => {
        // 파일은 pnpm seed가 비공개 버킷에 올린다(seed-files.ts)
        const hasFile = label === 'c3' && round === 1 && i < 3;
        assignmentSubmissions.push({
          _id: seedId(`submission:${label}:${round}:${String(student._id)}`),
          assignmentId,
          cohortId: cohortDoc._id,
          studentId: student._id,
          submittedAt,
          source: 'ADMIN',
          checkedBy: adminId,
          createdAt: submittedAt,
          ...(hasFile
            ? {
                file: {
                  key: `assignments/seed-assignment-${i + 1}.pdf`,
                  fileName: `1차과제_${String(student.name)}.pdf`,
                  size: SAMPLE_ASSIGNMENT_PDF.length,
                  mime: 'application/pdf',
                },
              }
            : {}),
        });
      });
    });
    projects.forEach(({ startDay, endDay, progress }, projectIndex) => {
      const round = projectIndex + 1;
      teamProjects.push({
        _id: seedId(`team-project:${label}:${round}`),
        cohortId: cohortDoc._id,
        round,
        title: `${round}차 팀 프로젝트`,
        startDate: at(startDay),
        endDate: at(endDay),
        createdAt: at(startDay - 3, 10),
        teams: progress.map((value, teamIndex) => {
          const { name, ...idea } = pick(TEAM_IDEAS, projectIndex + teamIndex);
          const slug = `https://example.com/${label}-${round}-team${teamIndex + 1}`;
          return {
            _id: seedId(`team:${label}:${round}:${teamIndex}`),
            number: teamIndex + 1,
            ...(name ? { name } : {}),
            ...idea,
            repoUrl: `${slug}/repo`,
            ...(value === 100 ? { siteUrl: slug } : {}),
            progress: value,
            ...(teamIndex === 0 ? { memo: TEAM_MEMO } : {}),
            members: members
              .filter((_, i) => i % progress.length === teamIndex)
              .map((student, i) => ({ studentId: student._id, role: pick(TEAM_ROLES, i) })),
          };
        }),
      });
    });
  };
  addCoursework(
    'c3',
    c3,
    c3Students,
    [
      { dueDay: -14, missing: 1 },
      { dueDay: -4, missing: 3 },
      { dueDay: 7, missing: 12 },
    ],
    [
      { startDay: -18, endDay: -8, progress: [100, 100, 100, 100] },
      { startDay: -3, endDay: 18, progress: [35, 20, 45, 30] },
    ],
  );
  addCoursework(
    'c5',
    c5,
    c5Students,
    [
      { dueDay: -170, missing: 0 },
      { dueDay: -110, missing: 1 },
      { dueDay: -50, missing: 0 },
    ],
    [
      { startDay: -150, endDay: -120, progress: [100, 100, 100] },
      { startDay: -70, endDay: -35, progress: [100, 100, 90] },
    ],
  );

  // ── CMS ───────────────────────────────────────────────────────────
  const banners = BANNERS.map((banner, i) => ({
    _id: seedId(`banner:${i}`),
    imageKey: `seed/banners/${i + 1}.webp`,
    mobileImageKey: `seed/banners/mobile-${i + 1}.webp`,
    textColor: 'DARK',
    ...banner,
    // 4번 풀스택 배너는 과정 페이지가 없어 뉴스 2번으로 연결한다
    ...(i === 3 ? { linkUrl: `/news/${seedId('cms:NEWS:1')}` } : {}),
    order: i,
    isActive: true,
  }));

  const cmsStatus = (title: string) =>
    title.startsWith('[임시저장]') ? 'DRAFT' : title.startsWith('[숨김]') ? 'HIDDEN' : 'PUBLISHED';
  // INTERVIEW_TITLES와 같은 순서의 주인공 기수 → 카드 뱃지 "BE 8" (09번, seed-texts.md 4절)
  const interviewCohorts = [c5, c6, c3, c7, c5, c5, c5, c6, c6, c7, c5];
  const cmsPosts = [
    ...NEWS_TITLES.map((title, i) => ({ type: 'NEWS', title, body: NEWS_BODIES[i]!, i })),
    ...INTERVIEW_TITLES.map((title, i) => ({
      type: 'INTERVIEW',
      title,
      body: INTERVIEW_BODIES[i]!,
      i,
    })),
  ].map(({ type, title, body, i }) => {
    const status = cmsStatus(title);
    // 인터뷰는 주인공이 수료(FE 15기)하거나 첫 팀 프로젝트를 마친 뒤에 게시되도록 간격을 좁힌다 (17번)
    const publishedAt = status === 'DRAFT' ? undefined : at(-3 - i * (type === 'NEWS' ? 9 : 2), 10);
    return {
      _id: seedId(`cms:${type}:${i}`),
      type,
      title: title.replace(/^\[(임시저장|숨김)\] /, ''),
      contentHtml: body.join(''),
      thumbnailKey: `seed/cms/${type.toLowerCase()}-${i + 1}.webp`,
      ...(type === 'INTERVIEW' ? { cohortId: interviewCohorts[i]!._id } : {}),
      imageKeys: [],
      status,
      authorId: superAdminId,
      createdAt: publishedAt ?? at(-1, 16),
      ...(publishedAt ? { publishedAt } : {}),
      ...(status === 'HIDDEN' ? { hiddenAt: at(-1, 9) } : {}),
    };
  });

  // ── 게시판 ─────────────────────────────────────────────────────────
  const boardAuthors = [demoStudentUser, ...authorUsers, generalUser];
  const boardPosts: SeedDoc[] = BOARD_TITLES.map((title, i) => {
    const withdrawn = title.startsWith('탈퇴한');
    const hidden = title.startsWith('운영 정책');
    return {
      _id: seedId(`board:${i}`),
      authorId: withdrawn ? null : pick(boardAuthors, i)._id,
      authorWithdrawn: withdrawn,
      title,
      contentHtml: BOARD_BODIES[i]!.join(''),
      imageKeys: [],
      createdAt: at(-1 - ((i * 2) % 30), 12 + (i % 9)),
      ...(hidden ? { hiddenAt: at(-1, 9), hiddenBy: adminId } : {}),
    };
  });
  const boardComments: SeedDoc[] = [];
  boardPosts.forEach((post, postIndex) => {
    BOARD_COMMENTS[postIndex]!.forEach((content, i) => {
      boardComments.push({
        _id: seedId(`comment:${postIndex}:${i}`),
        postId: post._id,
        authorId: pick(boardAuthors, postIndex + i + 3)._id,
        authorWithdrawn: false,
        content,
        createdAt: addMinutes(post.createdAt as Date, 30 + i * 45),
      });
    });
  });
  // 신고 (10번 "신고"). 승인된 신고의 대상(15번 글)은 위에서 이미 숨김이다
  const boardReports: SeedDoc[] = BOARD_REPORTS.map((report, i) => {
    const postIndex = report.post - 1;
    const targetId = report.comment
      ? seedId(`comment:${postIndex}:${report.comment - 1}`)
      : seedId(`board:${postIndex}`);
    const reporter = boardAuthors.find((user) => user.name === report.reporter)!;
    // 15번 글 숨김(하루 전 9시)보다 앞선 시각
    const createdAt = at(-2, 10 + i);
    const handled = report.status !== 'PENDING';
    return {
      _id: seedId(`board-report:${i}`),
      targetType: report.comment ? 'COMMENT' : 'POST',
      targetId,
      postId: seedId(`board:${postIndex}`),
      reporterId: reporter._id,
      reason: report.reason,
      status: report.status,
      createdAt,
      ...(handled ? { handledBy: adminId, handledAt: addMinutes(createdAt, 60) } : {}),
    };
  });

  // ── 문의 ──────────────────────────────────────────────────────────
  const inquiryStatuses: InquiryStatus[] = [
    'OPEN',
    'IN_PROGRESS',
    'OPEN',
    'ANSWERED',
    'OPEN',
    'IN_PROGRESS',
    'OPEN',
    'ANSWERED',
  ];
  const inquiries = INQUIRIES.map((inquiry, i) => {
    const createdAt = at(-1 - (i % 7), 9 + i);
    const status = inquiryStatuses[i] ?? 'OPEN';
    const history: { from: InquiryStatus; to: InquiryStatus; by: Types.ObjectId; at: Date }[] = [];
    if (status !== 'OPEN') {
      history.push({
        from: 'OPEN',
        to: 'IN_PROGRESS',
        by: adminId,
        at: addMinutes(createdAt, 120),
      });
    }
    if (status === 'ANSWERED') {
      history.push({
        from: 'IN_PROGRESS',
        to: 'ANSWERED',
        by: adminId,
        at: addMinutes(createdAt, 240),
      });
    }
    return {
      _id: seedId(`inquiry:${i}`),
      name: nextName(),
      email: email(`inquiry${String(i + 1).padStart(2, '0')}`),
      type: inquiry.type,
      ...(inquiry.type === 'CURRICULUM' ? { courseId: fe._id } : {}),
      content: inquiry.content,
      status,
      consent: consent('INQUIRY', createdAt),
      statusHistory: history,
      createdAt,
      ...(status === 'ANSWERED'
        ? {
            reply: {
              body: '문의 주셔서 감사합니다. 답변 예시입니다.',
              sentBy: adminId,
              sentAt: addMinutes(createdAt, 240),
            },
          }
        : {}),
    };
  });

  // ── 보고서 출력 기록 ───────────────────────────────────────────────
  const reportExports = [
    { day: -3, type: 'MONTHLY_ATTENDANCE', format: 'PDF' },
    { day: -20, type: 'ROSTER', format: 'XLSX' },
  ].map(({ day, type, format }, i) => ({
    _id: seedId(`report:${i}`),
    type,
    cohortId: c3._id,
    format,
    periodFrom: at(day - 30),
    periodTo: at(day),
    exportedBy: adminId,
    exportedAt: at(day, 17),
    createdAt: at(day, 17),
  }));

  addCoursework(
    'c6',
    c6,
    c6Students,
    [
      { dueDay: -110, missing: 0 },
      { dueDay: -60, missing: 1 },
      { dueDay: -12, missing: 2 },
    ],
    [
      { startDay: -90, endDay: -60, progress: [100, 100, 100] },
      { startDay: -25, endDay: 20, progress: [70, 55, 80] },
    ],
  );
  addCoursework(
    'c7',
    c7,
    c7Students,
    [
      { dueDay: -70, missing: 1 },
      { dueDay: -20, missing: 1 },
      { dueDay: 10, missing: 7 },
    ],
    [
      { startDay: -50, endDay: -25, progress: [100, 100, 100] },
      { startDay: 5, endDay: 45, progress: [0, 0, 0] },
    ],
  );

  // ── 감사 로그 · 운영 설정 (20번) ────────────────────────────────────
  const auditEntries: { actor: number; action: AuditAction; summary: string; at: Date }[] = [
    { actor: 1, action: 'APPLICATION', summary: 'FE 17기 신청 검토 시작', at: at(0, 0, 30) },
    { actor: 2, action: 'ATTENDANCE', summary: '출결 1건 수정 (FE 16기)', at: at(-1, 19, 5) },
    {
      actor: 1,
      action: 'TEAM_PROJECT',
      summary: 'FE 16기 2차 프로젝트 팀 수정',
      at: at(-1, 16, 20),
    },
    { actor: 0, action: 'CMS', summary: '뉴스 1건 게시', at: at(-1, 11, 10) },
    { actor: 1, action: 'APPLICATION', summary: 'FE 17기 신청 합격 처리', at: at(-2, 15) },
    { actor: 2, action: 'INQUIRY', summary: '문의 답변 1건 보내기', at: at(-2, 13, 40) },
    { actor: 1, action: 'REPORT', summary: 'FE 16기 월별 출결 현황 PDF 내보내기', at: at(-3, 17) },
    { actor: 0, action: 'COHORT', summary: 'AI 3기 기수 생성', at: at(-3, 10, 15) },
  ];
  const auditLogs = auditEntries.map(({ actor, action, summary, at: createdAt }, i) => ({
    _id: seedId(`audit:${i}`),
    actorId: adminUsers[actor]!._id,
    actorName: adminUsers[actor]!.name,
    actorRole: adminUsers[actor]!.role,
    action,
    summary,
    createdAt,
  }));
  const operationSettings = [
    { _id: seedId('operation-settings'), key: 'default', ...DEFAULT_OPERATION_SETTINGS },
  ];

  return {
    adminUsers,
    memberUsers,
    collections: {
      courses,
      cohorts,
      schedules,
      applications,
      students,
      invite_codes: inviteCodes,
      cohort_qr: cohortQr,
      attendances,
      banners,
      cms_posts: cmsPosts,
      board_posts: boardPosts,
      board_comments: boardComments,
      board_reports: boardReports,
      inquiries,
      report_exports: reportExports,
      assignments,
      assignment_submissions: assignmentSubmissions,
      team_projects: teamProjects,
      audit_logs: auditLogs,
      operation_settings: operationSettings,
    },
  };
};

/** 누적 확률 경계: 출석, 지각, 조퇴, 결석(나머지는 공결) */
type StatusLimits = readonly [number, number, number, number];
const DEFAULT_LIMITS: StatusLimits = [0.85, 0.93, 0.96, 0.98];
// 수업일이 많은 기수에 8% 지각을 쓰면 전원이 누적 지각 4회를 넘어 모두 위험 신호가 된다
const LONG_COURSE_LIMITS: StatusLimits = [0.95, 0.97, 0.98, 0.995];

type AttendanceInput = {
  statusLimits?: StatusLimits;
  random: SeedRandom;
  at: (dayOffset: number, hour?: number, minute?: number) => Date;
  students: SeedDoc[];
  schedules: SeedDoc[];
  cohortId: Types.ObjectId;
  adminId: Types.ObjectId;
};

/** 출석 약 85%, 지각 약 8%, 조퇴·결석·공결 섞음, 최근 3일은 퇴실 미확인(UNCONFIRMED) 몇 건 */
const buildAttendances = ({
  random,
  at,
  students,
  schedules,
  cohortId,
  adminId,
  statusLimits: [present, late, earlyLeave, absent] = DEFAULT_LIMITS,
}: AttendanceInput): SeedDoc[] => {
  const recentFrom = at(-3).getTime();
  const docs: SeedDoc[] = [];

  for (const schedule of schedules) {
    const startAt = schedule.startAt as Date;
    const endAt = schedule.endAt as Date;
    for (const student of students) {
      const drop = student.drop as { type: string; droppedAt: Date } | undefined;
      if (drop && (drop.type === 'PRE_START' || startAt.getTime() >= drop.droppedAt.getTime())) {
        continue;
      }
      const roll = random.next();
      let finalStatus: AttendanceFinalStatus =
        roll < present
          ? 'PRESENT'
          : roll < late
            ? 'LATE'
            : roll < earlyLeave
              ? 'EARLY_LEAVE'
              : roll < absent
                ? 'ABSENT'
                : 'EXCUSED';
      if (finalStatus === 'PRESENT' && startAt.getTime() >= recentFrom && random.next() < 0.15) {
        finalStatus = 'UNCONFIRMED';
      }

      const doc: SeedDoc = {
        _id: seedId(`attendance:${String(schedule._id)}:${String(student._id)}`),
        scheduleId: schedule._id,
        cohortId,
        studentId: student._id,
        finalStatus,
        source: 'QR',
        history: [],
        createdAt: startAt,
      };
      const onTime = addMinutes(startAt, -random.int(1, 20));
      const normalOut = addMinutes(endAt, random.int(0, 15));

      if (finalStatus === 'PRESENT' || finalStatus === 'UNCONFIRMED') {
        Object.assign(doc, { checkInAt: onTime, entryResult: 'PRESENT' });
      }
      if (finalStatus === 'PRESENT') {
        Object.assign(doc, { checkOutAt: normalOut, exitResult: 'CHECKED_OUT' });
      }
      if (finalStatus === 'LATE') {
        Object.assign(doc, {
          checkInAt: addMinutes(startAt, random.int(1, 40)),
          entryResult: 'LATE',
          checkOutAt: normalOut,
          exitResult: 'CHECKED_OUT',
        });
      }
      if (finalStatus === 'EARLY_LEAVE') {
        Object.assign(doc, {
          checkInAt: onTime,
          entryResult: 'PRESENT',
          checkOutAt: addMinutes(endAt, -random.int(30, 180)),
          exitResult: 'EARLY_LEAVE',
        });
      }
      if (finalStatus === 'ABSENT' || finalStatus === 'EXCUSED') {
        Object.assign(doc, {
          source: 'ADMIN',
          history: [
            {
              field: 'finalStatus',
              from: 'UNCONFIRMED',
              to: finalStatus,
              by: adminId,
              at: addMinutes(endAt, 60),
              ...(finalStatus === 'EXCUSED' ? { reason: '병원 진료 증빙 제출' } : {}),
            },
          ],
        });
      }
      docs.push(doc);
    }
  }
  return docs;
};

import type { Types } from 'mongoose';

import type {
  AdminRole,
  AttendanceFinalStatus,
  ConsentKind,
  InquiryStatus,
} from '../constants/enums';
import { LEGAL_VERSIONS } from '../constants/legal';
import { SEED_ADMIN_ACCOUNTS, SEED_MEMBER_ACCOUNTS } from './data/accounts';
import {
  AUTHOR_NICKNAMES,
  BANNERS,
  BOARD_TITLES,
  COMMENT_TEXTS,
  COMMON_HOLIDAYS,
  COURSES,
  INQUIRIES,
  INSTRUCTORS,
  INTERVIEW_TITLES,
  NEWS_TITLES,
  PERSON_NAMES,
  PROJECT_SCHEDULES,
  SAMPLE_ESSAY,
  SPECIAL_SCHEDULES,
  toHtml,
} from './data/texts';
import {
  addDays,
  addMinutes,
  createRandom,
  kstAt,
  randomToken,
  seedId,
  type SeedRandom,
} from './helpers';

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
    inquiries: SeedDoc[];
    report_exports: SeedDoc[];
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
  const generalUser = member('general', general.email, general.name, -20, true);
  const authorUsers = AUTHOR_NICKNAMES.map((nickname, i) =>
    member(`author-${i}`, email(`author${String(i + 1).padStart(2, '0')}`), nickname, -38 + i),
  );
  const bannedUser: SeedAuthUser = {
    ...member('banned', banned.email, banned.name, -25),
    status: 'BANNED',
    ban: { reason: '게시판 운영 정책 위반(도배)', bannedBy: adminId, bannedAt: at(-5) },
  };
  const memberUsers: SeedAuthUser[] = [demoStudentUser, generalUser, ...authorUsers, bannedUser];

  // ── 과정 ──────────────────────────────────────────────────────────
  const courses: SeedDoc[] = COURSES.map((course, i) => ({
    _id: seedId(`course:${course.code}`),
    ...course,
    order: i,
    isVisible: true,
    createdAt: at(-365),
  }));
  const [fe, be, ai] = courses as [SeedDoc, SeedDoc, SeedDoc];

  // ── 기수 ① ~ ⑤ ───────────────────────────────────────────────────
  const classTime = { days: ['MON', 'TUE', 'WED', 'THU', 'FRI'], start: '09:00', end: '18:00' };
  const instructors = (offset: number, count: number) =>
    Array.from({ length: count }, (_, i) => ({
      name: pick(INSTRUCTORS, offset + i),
      imageKey: `seed/instructors/${(offset + i) % INSTRUCTORS.length}.webp`,
      order: i,
    }));
  const cohort = (label: string, fields: Record<string, unknown>): SeedDoc => ({
    _id: seedId(`cohort:${label}`),
    classTime,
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
  const cohorts = [c1, c2, c3, c4, c5];

  // ── 일정 ──────────────────────────────────────────────────────────
  const CANCELED_DAY = -7;
  // 04번 수업 일정 자동 생성: 교육 기간 × 수업 요일(③은 매일)의 CLASS 일정을 AUTO로 만들고 recurrenceId로 묶는다.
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
  const extraSchedules: SeedDoc[] = [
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
      endAt: at(11 + i * 30),
      source: 'MANUAL',
    })),
  ];
  const schedules = [...classSchedules, ...extraSchedules];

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

  // ① SUBMITTED 8 (포트폴리오 + 자소서), ACCEPTED 2, REJECTED 2
  const c1Statuses = [
    ...Array<string>(8).fill('SUBMITTED'),
    'ACCEPTED',
    'ACCEPTED',
    'REJECTED',
    'REJECTED',
  ];
  c1Statuses.forEach((status, i) => {
    const createdAt = i === 0 ? firstApplicationAt : at(-10 + (i % 10), 10 + (i % 8));
    const name = nextName();
    const decided = status !== 'SUBMITTED';
    const appDoc = addApplication(`c1:${i}`, {
      cohortId: c1._id,
      name,
      email: email(`applicant${String(i + 1).padStart(2, '0')}`),
      // 파일은 데모 초기화 때 공개 버킷 seed/ → 비공개 버킷 applications/로 복사한다(17번)
      portfolio: {
        key: `applications/seed-portfolio-${i + 1}.pdf`,
        fileName: `포트폴리오_${name}.pdf`,
        size: 1_200_000 + i * 10_000,
        mime: 'application/pdf',
        ...(decided ? { deletedAt: at(-2, 15) } : {}),
      },
      essay: SAMPLE_ESSAY,
      status,
      consent: consent('APPLICATION', createdAt),
      createdAt,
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

  // ⑤ COMPLETED 15명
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
    students.push({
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

  // ── 기수 QR (기수마다 1개) ─────────────────────────────────────────
  const cohortQr = cohorts.map((c) => ({
    _id: seedId(`qr:${String(c._id)}`),
    cohortId: c._id,
    token: token(32),
    createdAt: at(-90),
  }));

  // ── 출결: ③의 지난 4주 CLASS 일정 (오늘은 비워 둠) ──────────────────
  const attendances = buildAttendances({
    random,
    at,
    students: c3Students,
    schedules: classSchedules.filter(
      (s) => !s.canceledAt && (s.startAt as Date).getTime() < at(0).getTime(),
    ),
    cohortId: c3._id,
    adminId,
  });

  // ── CMS ───────────────────────────────────────────────────────────
  const banners = BANNERS.map((banner, i) => ({
    _id: seedId(`banner:${i}`),
    imageKey: `seed/banners/${i + 1}.webp`,
    ...banner,
    order: i,
    isActive: true,
  }));

  const cmsStatus = (title: string) =>
    title.startsWith('[임시저장]') ? 'DRAFT' : title.startsWith('[숨김]') ? 'HIDDEN' : 'PUBLISHED';
  const cmsPosts = [
    ...NEWS_TITLES.map((title, i) => ({ type: 'NEWS', title, i })),
    ...INTERVIEW_TITLES.map((title, i) => ({ type: 'INTERVIEW', title, i })),
  ].map(({ type, title, i }) => {
    const status = cmsStatus(title);
    const publishedAt = status === 'DRAFT' ? undefined : at(-3 - i * 9, 10);
    return {
      _id: seedId(`cms:${type}:${i}`),
      type,
      title: title.replace(/^\[(임시저장|숨김)\] /, ''),
      contentHtml: toHtml(`${title.replace(/^\[(임시저장|숨김)\] /, '')} 본문 예시입니다.`),
      thumbnailKey: `seed/cms/${type.toLowerCase()}-${i + 1}.webp`,
      // 인터뷰 주인공은 ⑤ 종료 기수(FE 15기) 수료생 → 카드 뱃지 "FE 15" (09번, 2026-12-15)
      ...(type === 'INTERVIEW' ? { cohortId: c5._id } : {}),
      imageKeys: [],
      status,
      authorId: superAdminId,
      createdAt: publishedAt ?? at(-1, 16),
      ...(publishedAt ? { publishedAt } : {}),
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
      contentHtml: toHtml(`${title} — 본문 예시입니다.`),
      imageKeys: [],
      createdAt: at(-1 - ((i * 2) % 30), 12 + (i % 9)),
      ...(hidden ? { hiddenAt: at(-1, 9), hiddenBy: adminId } : {}),
    };
  });
  const boardComments: SeedDoc[] = [];
  boardPosts.forEach((post, postIndex) => {
    const count = 1 + (postIndex % 4);
    for (let i = 0; i < count; i += 1) {
      boardComments.push({
        _id: seedId(`comment:${postIndex}:${i}`),
        postId: post._id,
        authorId: pick(boardAuthors, postIndex + i + 3)._id,
        authorWithdrawn: false,
        content: pick(COMMENT_TEXTS, postIndex + i),
        createdAt: addMinutes(post.createdAt as Date, 30 + i * 45),
      });
    }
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
      inquiries,
      report_exports: reportExports,
    },
  };
};

type AttendanceInput = {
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
        roll < 0.85
          ? 'PRESENT'
          : roll < 0.93
            ? 'LATE'
            : roll < 0.96
              ? 'EARLY_LEAVE'
              : roll < 0.98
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

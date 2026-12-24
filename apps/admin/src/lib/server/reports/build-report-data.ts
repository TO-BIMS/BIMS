import 'server-only';

import { apiErrors } from '@repo/api';
import { Attendance, Cohort, connectDB, Course, Schedule, Student } from '@repo/db';
import type { StudentStatus } from '@repo/db/constants';
import { kstDateToUtc, utcToKstDate } from '@repo/utils';
import type { Types } from 'mongoose';

import { REPORT_TITLES } from '@/lib/constants';
import type { ReportPreviewRequest } from '@/lib/schema/reports';
import type { OperationSettings } from '@/lib/schema/settings';
import type { AttendanceRecord, ClassSchedule } from '@/lib/server/attendance';
import { computeFinalStatus, isBeforeDrop, isPreStartDrop } from '@/lib/utils/attendance';

import {
  buildAttendanceRate,
  buildMonthlyAttendance,
  type AttendanceReportStudent,
} from './attendance-content';
import type { ReportContent, ReportData } from './report-data';
import { buildDropouts, buildRoster, type ReportStudent } from './student-content';

type StudentRow = ReportStudent & { _id: Types.ObjectId };

const DAY_MS = 24 * 60 * 60 * 1000;

const NAME_SUFFIXES: Partial<Record<StudentStatus, string>> = {
  ON_LEAVE: ' (휴학)',
  DROPPED: ' (하차)',
};

/** 보고 기간의 수업(휴강 제외, 어제까지)과 수강생별 최종 결과. 휴학·하차는 이름 옆에 표시한다 */
const loadAttendance = async (
  { cohortId, from, to }: ReportPreviewRequest,
  students: StudentRow[],
  now: Date,
) => {
  // SPEC: 14 PM 결정(2026-12-17) 오늘과 미래 수업은 세지 않는다
  const todayStart = kstDateToUtc(utcToKstDate(now)).getTime();
  const end = new Date(Math.min(kstDateToUtc(to).getTime() + DAY_MS, todayStart));
  const classes = await Schedule.find(
    {
      cohortId,
      type: 'CLASS',
      canceledAt: null,
      startAt: { $gte: kstDateToUtc(from), $lt: end },
    },
    { startAt: 1, endAt: 1 },
  )
    .sort({ startAt: 1, _id: 1 })
    .lean<ClassSchedule[]>();
  const records = await Attendance.find(
    { scheduleId: { $in: classes.map((item) => item._id) } },
    { history: 0 },
  ).lean<AttendanceRecord[]>();
  const recordOf = new Map(
    records.map((record) => [`${record.scheduleId}:${record.studentId}`, record]),
  );
  const rows: AttendanceReportStudent[] = [];
  for (const student of students) {
    const dropped = student.status === 'DROPPED';
    const counted = classes.filter((item) => isBeforeDrop(student, item.startAt));
    // 개강 전 취소와 보고 기간 안에 센 수업이 없는 하차자는 뺀다 (14번, 2026-12-24)
    if (isPreStartDrop(student) || (dropped && counted.length === 0)) continue;
    rows.push({
      name: `${student.name}${NAME_SUFFIXES[student.status] ?? ''}`,
      dropped,
      statuses: counted.map(
        (item) =>
          computeFinalStatus(recordOf.get(`${item._id}:${student._id}`) ?? null, item, now) ??
          'UNCONFIRMED',
      ),
    });
  }
  return { classes, students: rows };
};

/** 보고서 내용 만들기 (14번). 렌더링(PDF·XLSX)은 이 결과만 쓴다 */
export const buildReportData = async (
  request: ReportPreviewRequest,
  settings: OperationSettings,
  authorName: string,
  now: Date,
): Promise<ReportData> => {
  const { type, cohortId, from, to, note, maskPhone } = request;
  await connectDB();
  const cohort = await Cohort.findById(cohortId, { name: 1, courseId: 1, capacity: 1 }).lean();
  if (!cohort) {
    throw apiErrors.notFound();
  }
  const [course, students] = await Promise.all([
    Course.findById(cohort.courseId, { name: 1 }).lean(),
    Student.find(
      { cohortId },
      { name: 1, email: 1, phone: 1, gender: 1, status: 1, userId: 1, drop: 1 },
    )
      .sort({ name: 1, _id: 1 })
      .lean<StudentRow[]>(),
  ]);

  let content: ReportContent;
  if (type === 'DROPOUTS') {
    content = buildDropouts(students, { capacity: cohort.capacity, from, to });
  } else if (type === 'ROSTER') {
    content = buildRoster(students, maskPhone ?? true);
  } else {
    const attendance = await loadAttendance(request, students, now);
    content =
      type === 'MONTHLY_ATTENDANCE'
        ? buildMonthlyAttendance(attendance)
        : buildAttendanceRate(attendance, settings);
  }

  return {
    type,
    title: REPORT_TITLES[type],
    courseName: course?.name ?? '',
    cohortName: cohort.name,
    from,
    to,
    authorName,
    createdAt: now,
    note: note || '-',
    ...content,
  };
};

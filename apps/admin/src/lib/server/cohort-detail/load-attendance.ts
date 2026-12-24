import 'server-only';

import { Attendance, Schedule, Student, type StudentDoc } from '@repo/db';
import type { AttendanceFinalStatus } from '@repo/db/constants';
import { kstDateToUtc, utcToKstDate } from '@repo/utils';

import type { AttendanceRecord, ClassSchedule } from '@/lib/server/attendance';
import type { CohortRecord } from '@/lib/server/cohorts';
import { computeFinalStatus, isBeforeDrop, isPreStartDrop } from '@/lib/utils/attendance';

type StudentRow = Pick<StudentDoc, 'cohortId' | 'name' | 'status' | 'userId' | 'drop'> & {
  _id: StudentDoc['cohortId'];
};
export type CohortAttendance = {
  /** 휴강을 뺀 전체 수업, 이른 것부터 */
  classes: ClassSchedule[];
  /** 그중 어제까지의 수업 */
  pastClasses: ClassSchedule[];
  /** 이름순. statuses는 pastClasses와 같은 순서이고, 하차한 수강생은 하차 전 수업까지, 개강 전 취소는 비어 있다 */
  students: (StudentRow & { statuses: (AttendanceFinalStatus | null)[] })[];
};

/** 기수마다 수업과 수강생별 최종 결과 (19번). 대시보드(15번)도 쓰므로 여러 기수를 한 번에 조회한다 */
export const loadAttendance = async (
  cohorts: CohortRecord[],
  now: Date,
): Promise<Map<string, CohortAttendance>> => {
  const cohortId = { $in: cohorts.map((cohort) => cohort._id) };
  const todayStart = kstDateToUtc(utcToKstDate(now));
  const [classes, students] = await Promise.all([
    Schedule.find(
      { cohortId, type: 'CLASS', canceledAt: null },
      { cohortId: 1, startAt: 1, endAt: 1 },
    )
      .sort({ startAt: 1, _id: 1 })
      .lean<ClassSchedule[]>(),
    Student.find({ cohortId }, { cohortId: 1, name: 1, status: 1, userId: 1, drop: 1 })
      .sort({ name: 1, _id: 1 })
      .lean<StudentRow[]>(),
  ]);
  const past = classes.filter((item) => item.startAt < todayStart);
  const records = await Attendance.find(
    { scheduleId: { $in: past.map((item) => item._id) } },
    { history: 0 },
  ).lean<AttendanceRecord[]>();
  const recordOf = new Map(
    records.map((record) => [`${record.scheduleId}:${record.studentId}`, record]),
  );

  const result = new Map<string, CohortAttendance>();
  for (const cohort of cohorts) {
    const id = String(cohort._id);
    const pastClasses = past.filter((item) => String(item.cohortId) === id);
    result.set(id, {
      classes: classes.filter((item) => String(item.cohortId) === id),
      pastClasses,
      students: students
        .filter((student) => String(student.cohortId) === id)
        .map((student) => ({
          ...student,
          statuses: isPreStartDrop(student)
            ? []
            : pastClasses
                .filter((item) => isBeforeDrop(student, item.startAt))
                .map((item) =>
                  computeFinalStatus(recordOf.get(`${item._id}:${student._id}`) ?? null, item, now),
                ),
        })),
    });
  }
  return result;
};

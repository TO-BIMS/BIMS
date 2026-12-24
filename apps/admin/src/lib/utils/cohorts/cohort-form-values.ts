import { kstDateToUtc } from '@repo/utils';
import type { DefaultValues } from 'react-hook-form';

import type {
  AdminCohortDetail,
  CohortFormValues,
  UpdateCohortRequest,
} from '@/lib/schema/cohorts';
import { toKstDate } from '@/lib/utils/date';

// SPEC: ADM-05 PM 결정(2026-12-24) 등록 화면의 기본값
const NEW_COHORT_VALUES: DefaultValues<CohortFormValues> = {
  courseId: '',
  name: '',
  status: 'RECRUITING',
  recruitStart: '',
  recruitEnd: '',
  startDate: '',
  endDate: '',
  classDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
  classStart: '09:00',
  classEnd: '18:00',
  portfolio: 'OFF',
  essay: 'OFF',
  classManagerIds: [],
  adminIds: [],
  instructors: [],
};

/** 저장된 기수 → 폼 값. 없으면 등록 화면의 기본값 */
export const toCohortFormValues = (cohort?: AdminCohortDetail): DefaultValues<CohortFormValues> => {
  if (!cohort) return NEW_COHORT_VALUES;
  return {
    courseId: cohort.courseId,
    name: cohort.name,
    number: cohort.number,
    capacity: cohort.capacity,
    status: cohort.status,
    recruitStart: toKstDate(cohort.recruitStartAt),
    recruitEnd: toKstDate(cohort.recruitEndAt),
    startDate: cohort.startDate,
    endDate: cohort.endDate,
    classDays: cohort.classTime.days,
    classStart: cohort.classTime.start,
    classEnd: cohort.classTime.end,
    portfolio: cohort.options.portfolio,
    essay: cohort.options.essay,
    classManagerIds: cohort.classManagers.map((manager) => manager.id),
    adminIds: cohort.admins.map((admin) => admin.id),
    instructors: cohort.instructors.map((instructor) => ({
      ...instructor,
      imageFile: null,
      imageError: '',
    })),
  };
};

/** 폼 값 → 저장 요청. 강사 이미지는 올린 뒤의 키를 받는다 */
export const toCohortRequest = (
  values: CohortFormValues,
  instructors: UpdateCohortRequest['instructors'],
): UpdateCohortRequest => ({
  number: values.number,
  name: values.name,
  capacity: values.capacity,
  recruitStartAt: kstDateToUtc(values.recruitStart).toISOString(),
  recruitEndAt: new Date(`${values.recruitEnd}T23:59:59+09:00`).toISOString(),
  startDate: values.startDate,
  endDate: values.endDate,
  status: values.status,
  classTime: { days: values.classDays, start: values.classStart, end: values.classEnd },
  instructors,
  classManagerIds: values.classManagerIds,
  adminIds: values.adminIds,
  options: { portfolio: values.portfolio, essay: values.essay },
});

/** 저장하면 서버가 내일부터의 자동 수업 일정을 다시 만드는지 (04번) */
export const isClassPlanChanged = (values: CohortFormValues, cohort: AdminCohortDetail) =>
  values.startDate !== cohort.startDate ||
  values.endDate !== cohort.endDate ||
  values.classStart !== cohort.classTime.start ||
  values.classEnd !== cohort.classTime.end ||
  values.classDays.join() !== cohort.classTime.days.join();

import { ID, ID2 } from '../test-fixtures';
import { cohortRequestSchema } from './cohort-request-schema';
import { updateCohortRequestSchema } from './update-cohort-request-schema';

const body = {
  number: 17,
  name: 'FE 17기',
  capacity: 30,
  recruitStartAt: '2026-12-01T00:00:00.000Z',
  recruitEndAt: '2027-02-01T00:00:00.000Z',
  startDate: '2027-03-02',
  endDate: '2027-07-02',
  status: 'RECRUITING',
  classTime: { days: ['MON', 'WED'], start: '09:00', end: '18:00' },
  instructors: [{ name: '강사', imageKey: 'temp/a.webp' }],
  classManagerIds: [ID],
  adminIds: [],
  options: { portfolio: 'OPTIONAL', essay: 'OFF' },
};

describe('04번 기수 요청', () => {
  it('CohortRequest: 정상값', () => {
    expect(cohortRequestSchema.safeParse({ courseId: ID, ...body }).success).toBe(true);
  });

  it('CohortRequest: 기간 관계·정원·강사 수', () => {
    expect(
      cohortRequestSchema.safeParse({ courseId: ID, ...body, recruitEndAt: body.recruitStartAt })
        .success,
    ).toBe(false);
    expect(
      cohortRequestSchema.safeParse({ courseId: ID, ...body, endDate: '2027-03-01' }).success,
    ).toBe(false);
    expect(
      cohortRequestSchema.safeParse({ courseId: ID, ...body, endDate: body.startDate }).success,
    ).toBe(true);
    expect(cohortRequestSchema.safeParse({ courseId: ID, ...body, capacity: 1000 }).success).toBe(
      false,
    );
    const eleven = Array.from({ length: 11 }, () => body.instructors[0]);
    expect(
      cohortRequestSchema.safeParse({ courseId: ID, ...body, instructors: eleven }).success,
    ).toBe(false);
  });

  it('모집 마감일은 개강일 전날(KST)까지만 받는다. 등록과 수정이 같다', () => {
    const lastDay = { ...body, recruitEndAt: '2027-03-01T14:59:59.000Z' };
    const sameDay = { ...body, recruitEndAt: '2027-03-01T15:00:00.000Z' };
    expect(cohortRequestSchema.safeParse({ courseId: ID, ...lastDay }).success).toBe(true);
    expect(updateCohortRequestSchema.safeParse(lastDay).success).toBe(true);
    for (const result of [
      cohortRequestSchema.safeParse({ courseId: ID, ...sameDay }),
      updateCohortRequestSchema.safeParse(sameDay),
    ]) {
      expect(result.error?.issues).toMatchObject([
        { path: ['recruitEndAt'], message: '모집 마감일은 개강일보다 빨라야 합니다.' },
      ]);
    }
  });

  it('CohortRequest: 담당자는 여러 명, 중복은 400', () => {
    const parse = (classManagerIds: string[]) =>
      cohortRequestSchema.safeParse({ courseId: ID, ...body, classManagerIds }).success;
    expect(parse([ID, ID2])).toBe(true);
    expect(parse([ID, ID])).toBe(false);
  });

  it('UpdateCohortRequest: courseId를 보내면 400(strict)', () => {
    expect(updateCohortRequestSchema.safeParse(body).success).toBe(true);
    expect(updateCohortRequestSchema.safeParse({ ...body, courseId: ID }).success).toBe(false);
  });
});

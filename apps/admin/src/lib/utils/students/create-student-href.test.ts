import {
  createStudentAttendanceHref,
  createStudentDetailHref,
  createStudentHref,
} from './create-student-href';

const cohortId = '64b0000000000000000000c1';
const query = { page: 2, limit: 20, cohortId, status: 'ENROLLED', q: 'kim' } as const;

describe('수강생 화면 주소', () => {
  it('조건을 바꾸거나 비우면 나머지는 두고 1쪽으로 돌아간다', () => {
    expect(createStudentHref(query, 'status', 'DROPPED')).toBe(
      `/students?cohortId=${cohortId}&status=DROPPED&q=kim`,
    );
    expect(createStudentHref(query, 'cohortId', '')).toBe('/students?status=ENROLLED&q=kim');
  });

  it('쪽을 바꾸면 조건은 그대로다', () => {
    expect(createStudentHref(query, 'page', '3')).toBe(
      `/students?cohortId=${cohortId}&status=ENROLLED&q=kim&page=3`,
    );
  });

  it('출결 쪽을 바꿔도 돌아갈 목록 조건(목록의 page 포함)은 그대로다', () => {
    const detail = createStudentDetailHref(new URLSearchParams('status=DROPPED&page=2'), 's1');
    const next = createStudentAttendanceHref(new URL(detail, 'http://a').searchParams, 's1', 3);
    const params = new URL(next, 'http://a').searchParams;
    expect(params.get('list')).toBe('status=DROPPED&page=2');
    expect(params.get('attendancePage')).toBe('3');
  });
});

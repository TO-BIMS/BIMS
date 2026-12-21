import { getTodayStateLabel } from './get-today-state-label';

describe('getTodayStateLabel', () => {
  it('상태마다 정해진 문구를 돌려준다', () => {
    expect(getTodayStateLabel({ state: 'NO_CLASS', isTeamProject: false })).toBe('수업 없음');
    expect(getTodayStateLabel({ state: 'BEFORE', isTeamProject: false })).toBe('수업 전');
    expect(getTodayStateLabel({ state: 'IN_CLASS', isTeamProject: false })).toBe('수업 중');
    expect(getTodayStateLabel({ state: 'ENDED', isTeamProject: false })).toBe('수업 종료');
  });

  it('팀 프로젝트 기간에는 수업 중일 때만 "팀 프로젝트"로 바꾼다', () => {
    expect(getTodayStateLabel({ state: 'IN_CLASS', isTeamProject: true })).toBe('팀 프로젝트');
    expect(getTodayStateLabel({ state: 'BEFORE', isTeamProject: true })).toBe('수업 전');
  });
});

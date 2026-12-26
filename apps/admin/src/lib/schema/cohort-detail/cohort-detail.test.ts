import { ID, ID2 } from '../test-fixtures';
import { teamProjectRequestSchema } from './team-project-schema';
import { teamRequestSchema } from './team-schema';

const team = {
  name: null,
  projectName: '여행 일정 공유',
  topic: null,
  repoUrl: 'https://example.com/team-1',
  siteUrl: null,
  progress: 40,
  memo: null,
  members: [{ studentId: ID, role: '디자인, 개발' }],
};

describe('19번 팀 프로젝트', () => {
  it('TeamRequest: 주소는 http(s)만, 진척 0~100 정수, 수강생 중복 불가', () => {
    const parse = (body: object) => teamRequestSchema.safeParse({ ...team, ...body }).success;
    expect(parse({})).toBe(true);
    expect(parse({ repoUrl: 'javascript:alert(1)' })).toBe(false);
    expect(parse({ siteUrl: 'example.com' })).toBe(false);
    expect(parse({ progress: 101 })).toBe(false);
    expect(parse({ members: [...team.members, { studentId: ID2, role: '팀장' }] })).toBe(true);
    expect(parse({ members: [...team.members, { studentId: ID, role: '팀장' }] })).toBe(false);
  });

  it('TeamProjectRequest: 종료일은 시작일 이후', () => {
    const parse = (endDate: string) =>
      teamProjectRequestSchema.safeParse({ title: '1차', startDate: '2026-12-10', endDate })
        .success;
    expect(parse('2026-12-10')).toBe(true);
    expect(parse('2026-12-09')).toBe(false);
  });
});

import type { ApplyForm } from '@/lib/schema/applications';
import type { CohortSummary } from '@/lib/schema/courses';

// shortcut: API를 연결하기 전 화면 확인용 예시 값. GET /api/apply/[cohortId]를 연결할 때 이 파일을 지운다
const cohort: CohortSummary = {
  id: '64b000000000000000000001',
  number: 16,
  name: 'FE 16기',
  recruitState: 'OPEN',
  recruitStartAt: '2026-12-01T00:00:00.000Z',
  recruitEndAt: '2027-02-28T14:59:00.000Z',
  startDate: '2027-03-09',
  endDate: '2027-08-28',
  classTime: { days: ['MON', 'TUE', 'WED', 'THU', 'FRI'], start: '09:00', end: '18:00' },
  capacity: 30,
};

const fe = {
  slug: 'frontend',
  code: 'FE',
  name: '프론트엔드 개발자 과정',
  thumbnailUrl: '/sample-fe.webp',
};
const be = {
  slug: 'backend',
  code: 'BE',
  name: '백엔드 개발자 과정',
  thumbnailUrl: '/sample-be.webp',
};
const ai = {
  slug: 'ai-service',
  code: 'AI',
  name: 'AI 서비스 개발자 과정',
  thumbnailUrl: '/sample-ai.webp',
};

export const sampleApplyForms = new Map<string, ApplyForm>([
  ['fe', { course: fe, cohort, options: { portfolio: 'REQUIRED', essay: 'OPTIONAL' } }],
  [
    'be',
    {
      course: be,
      cohort: { ...cohort, number: 9, name: 'BE 9기' },
      options: { portfolio: 'OPTIONAL', essay: 'OFF' },
    },
  ],
  [
    'ai',
    {
      course: ai,
      cohort: { ...cohort, number: 3, name: 'AI 3기' },
      options: { portfolio: 'OFF', essay: 'REQUIRED' },
    },
  ],
  [
    'closed',
    {
      course: fe,
      cohort: { ...cohort, number: 15, name: 'FE 15기', recruitState: 'CLOSED' },
      options: { portfolio: 'REQUIRED', essay: 'OPTIONAL' },
    },
  ],
]);

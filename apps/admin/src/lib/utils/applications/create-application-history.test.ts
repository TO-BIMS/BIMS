import type { AdminApplicationDetail } from '@/lib/schema/applications';

import { createApplicationHistory } from './create-application-history';

const admin = { id: '64b0000000000000000000b1', name: '김운영' };
const submitted: AdminApplicationDetail = {
  id: '64b0000000000000000000a1',
  cohortId: '64b0000000000000000000c1',
  cohortName: 'FE 17기',
  cohortBadge: 'FE 17',
  name: '박서연',
  email: 'seoyeon@example.com',
  status: 'SUBMITTED',
  hasPortfolio: false,
  hasEssay: false,
  createdAt: '2026-12-10T01:00:00.000Z',
  essay: null,
  portfolio: null,
  reviewedBy: null,
  reviewedAt: null,
  decidedBy: null,
  decidedAt: null,
  invite: null,
  confirmedAt: null,
  studentId: null,
  inviteExpiredAts: [],
  cancel: null,
};
const reviewed = { reviewedBy: admin, reviewedAt: '2026-12-11T01:00:00.000Z' };
const decided = { decidedBy: admin, decidedAt: '2026-12-12T01:00:00.000Z' };
const cancel = {
  type: 'NO_RESPONSE',
  memo: '세 번 연락함\n답이 없음',
  canceledBy: { ...admin, name: '이매니저' },
  canceledAt: '2026-12-13T01:00:00.000Z',
} as const;

const getRows = (changes: Partial<AdminApplicationDetail>) =>
  createApplicationHistory({ ...submitted, ...changes }).map(({ content, by }) => [content, by]);

describe('createApplicationHistory', () => {
  it('승인 뒤 취소한 신청은 취소 구분과 메모까지 최신순으로 보여 준다', () => {
    expect(getRows({ status: 'CANCELED', ...reviewed, ...decided, cancel })).toEqual([
      ['합격 취소 (연락 없음 · 세 번 연락함\n답이 없음)', '이매니저'],
      ['승인 (합격)', '김운영'],
      ['검토 시작', '김운영'],
      ['신청 접수', '지원자'],
    ]);
  });

  it('초대 만료는 여러 번이어도 모두 승인과 합격 취소 사이에 보여 준다', () => {
    const inviteExpiredAts = ['2026-12-12T10:00:00.000Z', '2026-12-12T20:00:00.000Z'];
    const rows = getRows({ status: 'CANCELED', ...decided, inviteExpiredAts, cancel });
    expect(rows.slice(1)).toEqual([
      ['초대 만료', '자동'],
      ['초대 만료', '자동'],
      ['승인 (합격)', '김운영'],
      ['신청 접수', '지원자'],
    ]);
    expect(rows[0]![0]).toContain('합격 취소');
  });

  it('취소 메모가 없으면 구분만 보여 준다', () => {
    const rows = getRows({ status: 'CANCELED', ...decided, cancel: { ...cancel, memo: null } });
    expect(rows[0]).toEqual(['합격 취소 (연락 없음)', '이매니저']);
  });

  it('수강 확정은 지원자가 한 일로 맨 위에 온다', () => {
    const confirmedAt = '2026-12-13T01:00:00.000Z';
    expect(getRows({ status: 'CONFIRMED', ...reviewed, ...decided, confirmedAt })).toEqual([
      ['수강 확정', '지원자'],
      ['승인 (합격)', '김운영'],
      ['검토 시작', '김운영'],
      ['신청 접수', '지원자'],
    ]);
  });

  it('검토 없이 불합격 처리한 신청에는 검토 시작이 없다', () => {
    expect(getRows({ status: 'REJECTED', ...decided })).toEqual([
      ['불합격', '김운영'],
      ['신청 접수', '지원자'],
    ]);
  });
});

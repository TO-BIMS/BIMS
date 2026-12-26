import { ACCEPTANCE_CANCEL_TYPE_LABELS } from '@/lib/constants';
import type { AdminApplicationDetail } from '@/lib/schema/applications';

/** 신청 접수부터 수강 확정·합격 취소까지 최신순으로 보여 준다 */
// SPEC: 05 신청 상세의 처리 이력 (2026-12-27 PM 결정)
export const createApplicationHistory = (application: AdminApplicationDetail) => {
  const { reviewedAt, reviewedBy, decidedAt, decidedBy, confirmedAt, cancel } = application;
  const entries = [{ at: application.createdAt, content: '신청 접수', by: '지원자' }];

  if (reviewedAt) {
    entries.push({ at: reviewedAt, content: '검토 시작', by: reviewedBy?.name ?? '-' });
  }
  if (decidedAt) {
    const content = application.status === 'REJECTED' ? '불합격' : '승인 (합격)';
    entries.push({ at: decidedAt, content, by: decidedBy?.name ?? '-' });
  }
  for (const at of application.inviteExpiredAts) {
    entries.push({ at, content: '초대 만료', by: '자동' });
  }
  if (cancel) {
    const detail = [ACCEPTANCE_CANCEL_TYPE_LABELS[cancel.type], cancel.memo]
      .filter(Boolean)
      .join(' · ');
    entries.push({
      at: cancel.canceledAt,
      content: `합격 취소 (${detail})`,
      by: cancel.canceledBy.name,
    });
  }
  if (confirmedAt) entries.push({ at: confirmedAt, content: '수강 확정', by: '지원자' });

  return entries.sort((a, b) => b.at.localeCompare(a.at));
};

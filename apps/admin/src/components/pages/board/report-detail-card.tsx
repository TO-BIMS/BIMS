import { Badge, Button, Notice } from '@repo/ui';

import { useHandleReport } from '@/hooks/board';
import { BOARD_REPORT_TARGET_LABELS, WITHDRAWN_MEMBER_LABEL } from '@/lib/constants';
import type { AdminBoardReport } from '@/lib/schema/board';
import { formatKstDateTime } from '@/lib/utils/date';

const TARGET_STATES = {
  VISIBLE: { label: '게시', tone: 'success' },
  HIDDEN: { label: '숨김', tone: 'neutral' },
  DELETED: { label: '삭제됨', tone: 'error' },
} as const;

const LIST_CLASS = 'grid grid-cols-[92px_1fr] gap-16 text-15 leading-[22px]';

/** 신고 검토 페이지의 맨 위 카드: 신고 대상, 신고 내용, 승인·반려 (10번) */
export const ReportDetailCard = ({ report }: { report: AdminBoardReport }) => {
  const { mutate, isPending, error } = useHandleReport(report.id);
  const { targetAuthor, reporter } = report;
  const targetState = TARGET_STATES[report.targetState];

  return (
    <section className="flex flex-col gap-24 rounded-[20px] border-1 border-border-default bg-bg-surface p-32">
      <div className="flex flex-col gap-16">
        <h2 className="text-16 leading-[24px] font-bold text-text-primary">신고 대상</h2>
        <dl className={LIST_CLASS}>
          <dt className="self-center font-bold text-text-secondary">종류</dt>
          <dd className="flex items-center gap-8 text-text-primary">
            {BOARD_REPORT_TARGET_LABELS[report.targetType]} · 지금 상태:
            <Badge tone={targetState.tone}>{targetState.label}</Badge>
          </dd>
          <dt className="font-bold text-text-secondary">작성자</dt>
          <dd className="break-all text-text-primary">
            {targetAuthor.withdrawn ? WITHDRAWN_MEMBER_LABEL : targetAuthor.nickname}
          </dd>
          <dt className="font-bold text-text-secondary">{report.comment ? '달린 글' : '제목'}</dt>
          <dd className="break-all text-text-primary">{report.post.title}</dd>
        </dl>
      </div>
      <hr className="border-border-divider" />
      <div className="flex flex-col gap-16">
        <h2 className="text-16 leading-[24px] font-bold text-text-primary">신고 내용</h2>
        <dl className={LIST_CLASS}>
          <dt className="font-bold text-text-secondary">신고한 회원</dt>
          <dd className="break-all text-text-primary">
            {reporter.withdrawn
              ? WITHDRAWN_MEMBER_LABEL
              : `${reporter.nickname} · ${reporter.email}`}
          </dd>
          <dt className="font-bold text-text-secondary">신고 시각</dt>
          <dd className="text-text-primary">{formatKstDateTime(report.createdAt)}</dd>
        </dl>
        <p className="rounded-r-[10px] border-l-3 border-border-brand-subtle bg-bg-subtle px-16 py-14 text-14 leading-[22px] wrap-break-word whitespace-pre-wrap text-text-body">
          {report.reason}
        </p>
      </div>
      {report.status === 'PENDING' && (
        <>
          <p className="text-13 leading-[20px] text-text-secondary">
            승인하면 글 · 댓글이 사용자 화면에서 숨겨지고, 같은 대상의 대기 중인 다른 신고도 함께
            승인됩니다.
            <br />
            반려하면 이 신고만 반려됩니다.
          </p>
          <div className="flex gap-8">
            <Button onClick={() => mutate('approve')} disabled={isPending}>
              승인
            </Button>
            <Button variant="outline" onClick={() => mutate('reject')} disabled={isPending}>
              반려
            </Button>
          </div>
        </>
      )}
      {report.handledBy && report.handledAt && (
        <dl className={LIST_CLASS}>
          <dt className="font-bold text-text-secondary">처리자</dt>
          <dd className="text-text-primary">{report.handledBy.name}</dd>
          <dt className="font-bold text-text-secondary">처리 시각</dt>
          <dd className="text-text-primary">{formatKstDateTime(report.handledAt)}</dd>
        </dl>
      )}
      {error && <Notice tone="error" title={error.message} />}
    </section>
  );
};

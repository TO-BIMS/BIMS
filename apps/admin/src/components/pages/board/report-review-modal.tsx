'use client';

import { Badge, Button, buttonVariants, ModalTemplate, Notice } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { useHandleReport } from '@/hooks/board';
import { BOARD_REPORT_TARGET_LABELS, WITHDRAWN_MEMBER_LABEL } from '@/lib/constants';
import type { AdminBoardReport } from '@/lib/schema/board';
import { createBoardDetailHref } from '@/lib/utils/board';
import { formatKstDateTime } from '@/lib/utils/date';

const TARGET_STATES = {
  VISIBLE: { label: '게시', tone: 'success' },
  HIDDEN: { label: '숨김', tone: 'neutral' },
  DELETED: { label: '삭제됨', tone: 'error' },
} as const;

const LIST_CLASS = 'grid grid-cols-[92px_1fr] gap-16 text-15 leading-[22px]';
const QUOTE_CLASS =
  'rounded-md border-l-4 border-border-default bg-bg-subtle px-18 py-16 text-14 leading-[22px] wrap-break-word whitespace-pre-wrap text-text-body';

type ReportReviewModalProps = { report: AdminBoardReport; onClose: () => void };

export const ReportReviewModal = ({ report, onClose }: ReportReviewModalProps) => {
  const searchParams = useSearchParams();
  const { mutate, isPending, error } = useHandleReport(report.id);
  const { targetAuthor, reporter } = report;
  const targetState = TARGET_STATES[report.targetState];
  const isWaiting = report.status === 'PENDING';

  return (
    <ModalTemplate
      className="w-640"
      title="신고 검토"
      actions={
        isWaiting ? (
          <>
            <Button onClick={() => mutate('approve', { onSuccess: onClose })} disabled={isPending}>
              승인
            </Button>
            <Button
              variant="outline"
              onClick={() => mutate('reject', { onSuccess: onClose })}
              disabled={isPending}
            >
              반려
            </Button>
            <Button variant="outline" onClick={onClose} disabled={isPending}>
              취소
            </Button>
          </>
        ) : (
          <Button variant="outline" onClick={onClose}>
            닫기
          </Button>
        )
      }
    >
      <section className="flex flex-col gap-16">
        <div className="flex min-h-36 items-center justify-between">
          <h3 className="text-16 leading-[24px] font-bold text-text-primary">신고 대상</h3>
          {report.targetState !== 'DELETED' && (
            <Link
              href={createBoardDetailHref(searchParams, report.post.id, report.comment?.id)}
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
              본문 보기
            </Link>
          )}
        </div>
        <dl className={LIST_CLASS}>
          <dt className="self-center text-text-secondary">종류</dt>
          <dd className="flex items-center gap-8 text-text-primary">
            {BOARD_REPORT_TARGET_LABELS[report.targetType]} · 지금 상태:
            <Badge tone={targetState.tone} size="md">
              {targetState.label}
            </Badge>
          </dd>
          <dt className="text-text-secondary">작성자</dt>
          <dd className="break-all text-text-primary">
            {targetAuthor.withdrawn ? WITHDRAWN_MEMBER_LABEL : targetAuthor.nickname}
          </dd>
          <dt className="text-text-secondary">{report.comment ? '달린 글' : '제목'}</dt>
          <dd className="break-all text-text-primary">{report.post.title}</dd>
        </dl>
        {report.comment && <p className={QUOTE_CLASS}>{report.comment.content}</p>}
      </section>
      <hr className="border-border-divider" />
      <section className="flex flex-col gap-16">
        <h3 className="text-16 leading-[24px] font-bold text-text-primary">신고 내용</h3>
        <dl className={LIST_CLASS}>
          <dt className="text-text-secondary">신고한 회원</dt>
          <dd className="break-all text-text-primary">
            {reporter.withdrawn
              ? WITHDRAWN_MEMBER_LABEL
              : `${reporter.nickname} · ${reporter.email}`}
          </dd>
          <dt className="text-text-secondary">신고 시각</dt>
          <dd className="text-text-primary">{formatKstDateTime(report.createdAt)}</dd>
          {report.handledBy && report.handledAt && (
            <>
              <dt className="text-text-secondary">처리자</dt>
              <dd className="text-text-primary">{report.handledBy.name}</dd>
              <dt className="text-text-secondary">처리 시각</dt>
              <dd className="text-text-primary">{formatKstDateTime(report.handledAt)}</dd>
            </>
          )}
        </dl>
        <p className={QUOTE_CLASS}>{report.reason}</p>
      </section>
      {isWaiting && (
        <p className="text-13 leading-[20px] text-text-secondary">
          승인하면 글 · 댓글이 사용자 화면에서 숨겨지고, 같은 대상의 대기 중인 다른 신고도 함께
          승인돼요.
          <br />
          반려하면 이 신고만 반려돼요.
        </p>
      )}
      {error && <Notice tone="error" title={error.message} />}
    </ModalTemplate>
  );
};

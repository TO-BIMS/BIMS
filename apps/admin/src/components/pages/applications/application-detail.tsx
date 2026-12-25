'use client';

import { ESSAY_MAX_LENGTH } from '@repo/db/constants';
import { Button, Notice } from '@repo/ui';

import { ErrorState } from '@/components/ui';
import { useApplication, useReviewApplication } from '@/hooks/applications';

import { ApplicationInfoCard } from './application-info-card';
import { PortfolioCard } from './portfolio-card';

export const ApplicationDetail = ({ id }: { id: string }) => {
  const { data: application, isPending, isLoadingError, error, refetch } = useApplication(id);
  const review = useReviewApplication(id);

  if (isPending) return <p className="text-15 text-text-secondary">신청을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  return (
    <div className="flex flex-col gap-20">
      <div className="flex items-center justify-between">
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          신청 상세
        </h1>
        {application.status === 'SUBMITTED' && (
          <Button variant="outline" onClick={() => review.mutate()} disabled={review.isPending}>
            검토 시작
          </Button>
        )}
      </div>
      {review.error && <Notice tone="error" title={review.error.message} />}
      <div className="grid grid-cols-2 items-start gap-20 *:min-w-0">
        <ApplicationInfoCard application={application} />
        <PortfolioCard application={application} />
      </div>
      <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
        <h2 className="text-17 leading-[26px] font-bold text-text-primary">
          자소서 · 지원 이유와 바라는 목표
        </h2>
        {application.essay ? (
          <>
            <p className="mt-16 text-15 leading-[26px] wrap-break-word whitespace-pre-wrap text-text-body">
              {application.essay}
            </p>
            <p className="mt-12 text-right text-13 text-text-secondary">
              {application.essay.length} / {ESSAY_MAX_LENGTH}자
            </p>
          </>
        ) : (
          <p className="mt-16 text-15 text-text-secondary">제출한 자기소개서가 없습니다.</p>
        )}
      </section>
    </div>
  );
};

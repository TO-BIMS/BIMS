'use client';

import { Badge, Button, Icon, Notice } from '@repo/ui';

import { ErrorToast } from '@/components/ui';
import { useDeletePortfolio, usePortfolioUrl } from '@/hooks/applications';
import { useErrorToast } from '@/hooks/ui';
import type { AdminApplicationDetail } from '@/lib/schema/applications';
import { formatFileSize, openFileInNewTab } from '@/lib/utils/file';

export const PortfolioCard = ({ application }: { application: AdminApplicationDetail }) => {
  const { portfolio, decidedAt } = application;
  const { mutateAsync, isPending } = usePortfolioUrl(application.id);
  const deletePortfolio = useDeletePortfolio(application.id);
  const { message, showError } = useErrorToast();

  const renderContent = () => {
    if (!portfolio) {
      return <p className="text-15 text-text-secondary">제출한 포트폴리오가 없습니다.</p>;
    }
    if (portfolio.state === 'DELETED') {
      return (
        <p className="flex items-center gap-10 rounded-md border-1 border-dashed border-border-default bg-bg-subtle px-18 py-16 text-14 text-text-secondary">
          <Badge size="md">파일 삭제됨</Badge>
          합격 · 불합격 처리 직후 삭제
        </p>
      );
    }
    return (
      <div className="flex items-center gap-12 rounded-md border-1 border-border-default px-18 py-16">
        <span className="flex size-40 shrink-0 items-center justify-center rounded-[10px] bg-bg-brand text-action-primary">
          <Icon type="file-text" className="size-20" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-16 font-bold text-text-primary" title={portfolio.fileName}>
            {portfolio.fileName}
          </p>
          <p className="text-13 text-text-secondary">{formatFileSize(portfolio.size)}</p>
        </div>
        {/* SPEC: 05 PM 결정(2026-12-26) 처리된 신청에 파일이 남아 있으면 자동 삭제에 실패한 것이다. 받을 수는 없다 */}
        {decidedAt ? (
          <Button
            variant="secondary"
            onClick={() =>
              deletePortfolio.mutate(undefined, { onError: (error) => showError(error.message) })
            }
            disabled={deletePortfolio.isPending}
          >
            {deletePortfolio.isPending ? '삭제 중…' : '다시 시도'}
          </Button>
        ) : (
          <Button
            variant="secondary"
            onClick={() => openFileInNewTab(mutateAsync, showError)}
            disabled={isPending}
          >
            다운로드
          </Button>
        )}
      </div>
    );
  };

  return (
    <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
      <h2 className="mb-16 text-17 leading-[26px] font-bold text-text-primary">포트폴리오</h2>
      {renderContent()}
      {portfolio?.state === 'AVAILABLE' && decidedAt && (
        <Notice
          tone="warning"
          title="삭제 요청에 실패했습니다. 다시 시도해 주세요."
          className="mt-16"
        />
      )}
      {portfolio && !decidedAt && (
        <p className="mt-16 text-13 leading-[20px] text-text-secondary">
          합격 · 불합격을 처리하면 파일은 바로 삭제됩니다.
        </p>
      )}
      <ErrorToast message={message} />
    </section>
  );
};

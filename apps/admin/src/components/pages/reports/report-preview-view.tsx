'use client';

import { Button, buttonVariants, Notice } from '@repo/ui';
import Link from 'next/link';

import { ErrorState } from '@/components/ui';
import { useExportReport, useReportPreview } from '@/hooks/reports';
import { REPORT_TITLES } from '@/lib/constants';
import type { ReportRequest } from '@/lib/schema/reports';

import { ReportPdf } from './report-pdf';

export const ReportPreviewView = ({ request }: { request: ReportRequest }) => {
  const { format, ...previewRequest } = request;
  const { data, isPending, isLoadingError, error, refetch } = useReportPreview(previewRequest);
  const exportReport = useExportReport();
  const title = `서식 미리보기 · ${REPORT_TITLES[request.type]}`;
  const paper = request.type === 'MONTHLY_ATTENDANCE' ? 'A4 가로' : 'A4 세로';
  const guide =
    format === 'PDF'
      ? '실제 내보내기 파일과 같은 모양입니다.'
      : '내용은 Excel 파일과 같고 모양은 다릅니다.';

  return (
    <>
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
            {title}
          </h1>
          <p className="mt-4 text-14 leading-[20px] text-text-secondary">
            {paper} · {guide}
          </p>
        </div>
        <div className="flex gap-8">
          <Button disabled={exportReport.isPending} onClick={() => exportReport.mutate(request)}>
            {exportReport.isPending ? '만드는 중…' : '내보내기'}
          </Button>
          <Link href="/reports" className={buttonVariants({ variant: 'outline' })}>
            닫기
          </Link>
        </div>
      </div>
      {exportReport.error && <Notice tone="error" title={exportReport.error.message} />}
      {isPending && <p className="text-15 text-text-secondary">미리보기를 만드는 중입니다…</p>}
      {isLoadingError && <ErrorState message={error.message} onRetry={() => refetch()} />}
      {data && <ReportPdf file={data} title={title} />}
    </>
  );
};

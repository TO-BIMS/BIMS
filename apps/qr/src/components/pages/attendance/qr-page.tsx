'use client';

import { Notice } from '@repo/ui';
import { useState } from 'react';

import { ApiError } from '@/api/core';
import { ErrorState } from '@/components/ui';
import { useQrMe, useScanQr } from '@/hooks/attendance';
import { SCAN_RESULT_LABELS } from '@/lib/constants';
import { formatKstTime } from '@/lib/utils/date';

import { CohortCard } from './cohort-card';
import { MessageCard } from './message-card';
import { ScanLayer } from './scan-layer';
import { ScanResultNotice } from './scan-result-notice';

type QrPageProps = {
  webBaseUrl: string;
  /** 보낼 로그인 주소가 없는 Preview는 null */
  loginUrl: string | null;
};

// 읽은 글이 요청 형식에 맞지 않으면(500자 초과 등) 400이 온다. 사용자에게는 잘못된 QR이다
const getScanErrorMessage = (error: Error) =>
  error instanceof ApiError && error.status === 400 ? '유효하지 않은 QR입니다.' : error.message;

/** QR 출결 (QR-01). 판정과 시각은 서버 응답을 그대로 보여 준다 */
export const QrPage = ({ webBaseUrl, loginUrl }: QrPageProps) => {
  const me = useQrMe();
  const scan = useScanQr();
  const [scanningCohortId, setScanningCohortId] = useState<string | null>(null);

  if (me.isPending) {
    return (
      <p role="status" className="py-40 text-center text-14 leading-[20px] text-text-secondary">
        불러오는 중입니다…
      </p>
    );
  }
  if (me.isLoadingError) {
    return <ErrorState message={me.error.message} onRetry={() => void me.refetch()} />;
  }

  const { state, cohorts } = me.data;
  if (state === 'NOT_STUDENT') {
    return (
      <MessageCard
        title="수강을 확정한 수강생만 이용할 수 있습니다"
        description="합격 안내 메일의 초대 링크에서 수강을 확정하면 이용할 수 있습니다."
        homeUrl={`${webBaseUrl}/`}
      />
    );
  }

  const scanningCohort = cohorts.find((cohort) => cohort.cohortId === scanningCohortId);
  const closeLayer = () => setScanningCohortId(null);
  const handleRead = (payload: string) => {
    closeLayer();
    scan.mutate(payload, {
      onError: (error) => {
        if (loginUrl && error instanceof ApiError && error.status === 401) {
          window.location.assign(loginUrl);
        }
      },
    });
  };

  return (
    <div className="flex flex-col gap-18 md:gap-28">
      <h1 className="sr-only">QR 출결</h1>
      {scan.isSuccess && (
        <ScanResultNotice
          key={scan.submittedAt}
          tone="success"
          title={`${SCAN_RESULT_LABELS[scan.data.result]} 처리됐습니다`}
          description={`${formatKstTime(scan.data.at)} · 서버 기준 시각`}
        />
      )}
      {scan.isError && (
        <ScanResultNotice
          key={scan.submittedAt}
          tone="error"
          title={getScanErrorMessage(scan.error)}
        />
      )}
      {cohorts.length > 1 && (
        <Notice
          tone="info"
          title={`소속 기수가 ${cohorts.length}개입니다.`}
          description="기수마다 따로 스캔합니다. 지금 수업 중인 기수의 QR을 찍어 주세요."
        />
      )}
      {cohorts.map((cohort) => (
        <CohortCard
          key={cohort.cohortId}
          cohort={cohort}
          isScanning={scan.isPending}
          onScan={() => setScanningCohortId(cohort.cohortId)}
        />
      ))}
      {scanningCohort && (
        <ScanLayer cohort={scanningCohort} onRead={handleRead} onClose={closeLayer} />
      )}
    </div>
  );
};

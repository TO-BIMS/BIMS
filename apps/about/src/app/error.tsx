'use client';

import { Button, PageContainer } from '@repo/ui';
import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';

type ErrorPageProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

// about의 page·layout 렌더 오류는 구간마다 error.tsx를 두지 않고 이 화면 하나로 처리한다
const ErrorPage = ({ error, retry }: ErrorPageProps) => {
  useEffect(() => {
    // digest가 있으면 서버 오류라 instrumentation의 onRequestError가 이미 보냈다
    if (!error.digest) Sentry.captureException(error);
  }, [error]);

  return (
    <PageContainer>
      {/* 서버 오류의 원래 문구는 production에서 가려지므로 00번 INTERNAL 문구를 쓴다 */}
      <div
        role="alert"
        className="flex flex-col items-center gap-12 py-40 text-14 leading-[20px] text-text-secondary"
      >
        <p>일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.</p>
        <Button variant="outline" onClick={retry}>
          다시 시도
        </Button>
      </div>
    </PageContainer>
  );
};

export default ErrorPage;

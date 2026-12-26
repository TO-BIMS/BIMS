'use client';

import { useSyncExternalStore } from 'react';

import { REPORT_PREVIEW_STORAGE_KEY } from '@/lib/constants';

import { ReportPreviewView } from './report-preview-view';

// 보관함 내용은 이 화면을 보는 동안 바뀌지 않아서 지켜볼 것이 없다
const subscribe = () => () => {};

export const ReportPreview = () => {
  const stored = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(REPORT_PREVIEW_STORAGE_KEY),
    () => undefined,
  );

  // 서버에는 보관함이 없어서 브라우저가 읽을 때까지 아무것도 그리지 않는다
  if (stored === undefined) return null;

  if (!stored) {
    return (
      <p className="text-15 text-text-secondary">
        미리볼 내용이 없습니다. 보고서 출력에서 서식 미리보기를 눌러 주세요.
      </p>
    );
  }

  return <ReportPreviewView request={JSON.parse(stored)} />;
};

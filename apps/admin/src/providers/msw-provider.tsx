'use client';

import { useEffect, useState, type ReactNode } from 'react';

const isMockingEnabled =
  process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_API_MOCKING === 'enabled';

// 개발 모드 Strict Mode에서 effect가 두 번 실행되어도 worker는 한 번만 시작한다.
let workerPromise: Promise<void> | null = null;

// msw/browser는 서버 번들에서 해석되지 않으므로(exports의 node 조건이 null),
// Next가 컴파일 때 치환하는 typeof window 분기 안에서만 import한다.
const startWorker = () => {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }

  workerPromise ??= import('@/mocks/browser').then(({ worker }) =>
    worker.start({ onUnhandledFrame: 'bypass' }).then(() => undefined),
  );

  return workerPromise;
};

// 브라우저 쪽 MSW: 켜져 있으면 worker가 준비된 뒤에 화면을 그린다.
export const MswProvider = ({ children }: { children: ReactNode }) => {
  const [isReady, setIsReady] = useState(!isMockingEnabled);

  useEffect(() => {
    if (!isMockingEnabled) {
      return;
    }

    startWorker()
      .catch((error: unknown) => {
        console.error('[msw] worker 시작 실패', error);
      })
      .finally(() => setIsReady(true));
  }, []);

  return isReady ? children : null;
};

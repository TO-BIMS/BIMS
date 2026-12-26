'use client';

import { getNextDemoResetAt } from '@repo/db/constants';
import { DemoBanner } from '@repo/ui';

// 함수 prop은 서버 레이아웃에서 바로 넘길 수 없어 클라이언트 컴포넌트로 감싼다
export const DemoResetBanner = () => <DemoBanner getNextResetAt={getNextDemoResetAt} />;

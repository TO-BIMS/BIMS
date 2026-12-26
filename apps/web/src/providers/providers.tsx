'use client';

import { ClickGuard } from '@repo/ui';
import type { ReactNode } from 'react';

import { MswProvider } from './msw-provider';
import { QueryProvider } from './query-provider';

export const Providers = ({ children }: { children: ReactNode }) => (
  <MswProvider>
    <QueryProvider>
      <ClickGuard />
      {children}
    </QueryProvider>
  </MswProvider>
);

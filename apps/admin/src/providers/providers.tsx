'use client';

import { ClickGuard } from '@repo/ui';
import type { ReactNode } from 'react';

import { QueryProvider } from './query-provider';

export const Providers = ({ children }: { children: ReactNode }) => (
  <QueryProvider>
    <ClickGuard />
    {children}
  </QueryProvider>
);

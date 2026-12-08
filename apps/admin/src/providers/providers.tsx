'use client';

import type { ReactNode } from 'react';

import { MswProvider } from './msw-provider';
import { QueryProvider } from './query-provider';

export const Providers = ({ children }: { children: ReactNode }) => (
  <MswProvider>
    <QueryProvider>{children}</QueryProvider>
  </MswProvider>
);

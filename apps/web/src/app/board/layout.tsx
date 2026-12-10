import type { ReactNode } from 'react';

import { BanBanner } from '@/components/pages/board';

const BoardLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <main className="mx-auto w-full max-w-768 px-20 py-24 sm:py-40">
    <BanBanner />
    {children}
  </main>
);

export default BoardLayout;

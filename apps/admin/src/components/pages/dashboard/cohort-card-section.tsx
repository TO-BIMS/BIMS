import type { ReactNode } from 'react';

type CohortCardSectionProps = { title: string; children: ReactNode };

export const CohortCardSection = ({ title, children }: CohortCardSectionProps) => (
  <section className="px-24 first:pl-0 last:pr-0">
    <h4 className="mb-12 text-14 font-bold text-text-primary">{title}</h4>
    {children}
  </section>
);

import { cn } from '@repo/ui';

import { ADMIN_FEATURES } from '@/lib/constants';

type FeatureItemsProps = { items: string[]; className?: string };

/** 점이 붙은 기능 이름 목록 */
export const FeatureItems = ({ items, className }: FeatureItemsProps) => (
  <ul className={cn('grid gap-4 md:grid-cols-2 md:gap-8', className)}>
    {items.map((item) => (
      <li
        key={item}
        className="flex items-center gap-12 text-14 leading-[24px] text-text-primary md:text-16 md:leading-[28px]"
      >
        <span aria-hidden="true" className="size-6 shrink-0 rounded-full bg-brand-periwinkle-500" />
        {item}
      </li>
    ))}
  </ul>
);

/** 관리자 시스템의 기능을 분류별로 나눈 목록 */
export const AdminFeatureList = () => (
  <ul className="divide-y-1 divide-border-brand-subtle">
    {ADMIN_FEATURES.map((feature) => (
      <li
        key={feature.category}
        className="grid gap-8 py-20 first:pt-0 last:pb-0 md:grid-cols-[240px_1fr] md:gap-0 md:py-24"
      >
        <h4 className="text-16 leading-[26px] font-bold text-text-primary md:text-18 md:leading-[28px]">
          {feature.category} ({feature.items.length})
        </h4>
        <FeatureItems items={feature.items} className="min-[1440px]:grid-cols-3" />
      </li>
    ))}
  </ul>
);

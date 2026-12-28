import { cn } from '@repo/ui';

import { Card, type CardProps } from '@/components/ui';

export type CardItem = {
  title: string;
  text?: string;
  label?: string;
  link?: { href: string; text: string };
  tone?: CardProps['tone'];
};

const COLUMNS_CLASS = {
  2: 'min-[1280px]:grid-cols-2',
  3: 'min-[1280px]:grid-cols-3',
  4: 'md:grid-cols-2 min-[1600px]:grid-cols-4',
};

// narrow: 4칸 카드, compact: 모바일에서도 낮은 4칸 카드
const SIZE_CLASS = {
  default: { card: '', title: 'text-18 leading-[28px] md:text-24 md:leading-[36px]' },
  narrow: { card: 'md:px-28', title: 'text-18 leading-[28px] md:text-22 md:leading-[34px]' },
  compact: {
    card: 'gap-2 py-18 md:px-28',
    title: 'text-17 leading-[26px] md:text-22 md:leading-[34px]',
  },
};

type InfoCardProps = { item: CardItem; tone?: CardProps['tone']; size?: keyof typeof SIZE_CLASS };

/** 작은 글자, 제목, 설명, 링크가 차례로 있는 카드 */
export const InfoCard = ({ item, tone = item.tone, size = 'default' }: InfoCardProps) => (
  <Card
    tone={tone}
    className={cn(
      'flex h-full flex-col gap-6 md:gap-10',
      tone === 'soft' && 'gap-8 md:gap-12',
      SIZE_CLASS[size].card,
    )}
  >
    {item.label && (
      <p
        className={cn(
          'font-bold text-brand-periwinkle-500',
          tone === 'brand' && 'text-brand-lavender-200',
        )}
      >
        {item.label}
      </p>
    )}
    <h4
      className={cn(
        'font-ibm-plex font-bold text-text-primary',
        tone === 'brand' && 'text-text-inverse',
        SIZE_CLASS[size].title,
      )}
    >
      {item.title}
    </h4>
    {item.text && <p className="wrap-break-word">{item.text}</p>}
    {item.link && (
      <a
        href={item.link.href}
        target="_blank"
        rel="noreferrer"
        aria-label={`${item.title}, ${item.link.text} (새 탭)`}
        className="self-start pt-6 font-bold text-text-primary hover:underline md:pt-14"
      >
        {item.link.text} ↗
      </a>
    )}
  </Card>
);

type CardListProps = {
  items: CardItem[];
  columns: keyof typeof COLUMNS_CLASS;
  tone?: CardProps['tone'];
  size?: keyof typeof SIZE_CLASS;
};

export const CardList = ({ items, columns, tone, size = 'default' }: CardListProps) => (
  <ul
    className={cn('grid gap-20 md:gap-28', size !== 'default' && 'gap-12', COLUMNS_CLASS[columns])}
  >
    {items.map((item) => (
      <li key={item.title}>
        <InfoCard item={item} tone={tone} size={size} />
      </li>
    ))}
  </ul>
);

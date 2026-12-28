import { Fragment } from 'react';

import { InfoCard, type CardItem } from './card-list';

/** 화살표로 이어진 단계 카드. PC는 오른쪽, 모바일은 아래로 이어진다 */
export const FlowCards = ({ items }: { items: CardItem[] }) => (
  <ol className="flex flex-col gap-8 min-[1280px]:flex-row min-[1280px]:gap-14">
    {items.map((item, index) => (
      <Fragment key={item.title}>
        {index > 0 && (
          <li
            aria-hidden="true"
            className="self-center text-22 leading-[30px] font-bold text-brand-periwinkle-500 min-[1280px]:text-28 min-[1280px]:leading-[38px]"
          >
            <span className="min-[1280px]:hidden">↓</span>
            <span className="hidden min-[1280px]:inline">→</span>
          </li>
        )}
        <li className="min-[1280px]:flex-1">
          <InfoCard item={item} />
        </li>
      </Fragment>
    ))}
  </ol>
);

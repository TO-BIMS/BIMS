'use client';

import { FilterTabs } from '@repo/ui';
import Link from 'next/link';

import { usePendingBlock } from '@/hooks/dashboard';
import { BOARD_TAB_LABELS } from '@/lib/constants';

const getTabHref = (tab: string) => `/cms/board?tab=${tab}`;

export const BoardTabs = ({ tab }: { tab: keyof typeof BOARD_TAB_LABELS }) => {
  // 사이드바와 같은 값이라 새로 요청하지 않는다
  const { data } = usePendingBlock();

  return (
    <FilterTabs
      ariaLabel="게시판 관리 목록 종류"
      linkComponent={Link}
      items={Object.entries(BOARD_TAB_LABELS).map(([value, label]) => ({
        label,
        href: getTabHref(value),
        count: value === 'reports' ? data?.reports.total : undefined,
      }))}
      currentHref={getTabHref(tab)}
    />
  );
};

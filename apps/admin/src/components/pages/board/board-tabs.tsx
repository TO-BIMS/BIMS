import { FilterTabs } from '@repo/ui';
import Link from 'next/link';

import { BOARD_TAB_LABELS } from '@/lib/constants';

const getTabHref = (tab: string) => `/cms/board?tab=${tab}`;

export const BoardTabs = ({ tab }: { tab: keyof typeof BOARD_TAB_LABELS }) => (
  <FilterTabs
    ariaLabel="게시판 관리 목록 종류"
    linkComponent={Link}
    items={Object.entries(BOARD_TAB_LABELS).map(([value, label]) => ({
      label,
      href: getTabHref(value),
    }))}
    currentHref={getTabHref(tab)}
  />
);

import type { Meta, StoryObj } from '@storybook/react-vite';

import { FilterTabs } from './filter-tabs';

const meta = {
  title: 'Components/FilterTabs',
  component: FilterTabs,
  args: {
    ariaLabel: '게시판 관리 목록 종류',
    currentHref: '?tab=posts',
    items: [
      { label: '게시글', href: '?tab=posts' },
      { label: '댓글', href: '?tab=comments' },
      { label: '신고', href: '?tab=reports' },
    ],
  },
} satisfies Meta<typeof FilterTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithCount: Story = {
  args: {
    currentHref: '?tab=reports',
    items: [
      { label: '게시글', href: '?tab=posts' },
      { label: '댓글', href: '?tab=comments', count: 12 },
      { label: '신고', href: '?tab=reports', count: 2 },
    ],
  },
};

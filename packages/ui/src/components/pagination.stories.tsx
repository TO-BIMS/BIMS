import type { Meta, StoryObj } from '@storybook/react-vite';

import { Pagination } from './pagination';

const meta = {
  title: 'Components/Pagination',
  component: Pagination,
  args: {
    currentPage: 1,
    totalPages: 10,
    getHref: (page: number) => `?page=${page}`,
  },
  argTypes: {
    currentPage: { control: { type: 'number', min: 1 } },
    totalPages: { control: { type: 'number', min: 0 } },
  },
} satisfies Meta<typeof Pagination>;

export default meta;

type Story = StoryObj<typeof meta>;

export const FirstPage: Story = {};

/** 현재 쪽이 가운데: 10쪽 중 7쪽 → 5~9 */
export const MiddlePage: Story = { args: { currentPage: 7 } };

export const LastPage: Story = { args: { currentPage: 10 } };

/** 1쪽뿐이면 아무것도 그리지 않는다 */
export const SinglePage: Story = { args: { totalPages: 1 } };

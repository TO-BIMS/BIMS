import type { Meta, StoryObj } from '@storybook/react-vite';

import { PageContainer } from './page-container';

const meta = {
  title: 'Components/PageContainer',
  component: PageContainer,
  args: {
    children: <div className="h-200 rounded-sm bg-bg-surface p-16">본문</div>,
    bgClassName: 'bg-bg-page',
  },
} satisfies Meta<typeof PageContainer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Common: Story = {};

export const Narrow: Story = { args: { width: 760 } };

export const Admin: Story = { args: { variant: 'admin' } };

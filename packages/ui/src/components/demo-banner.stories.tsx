import type { Meta, StoryObj } from '@storybook/react-vite';

import { DemoBanner } from './demo-banner';

const hoursLater = (hours: number) => (now: Date) =>
  new Date(now.getTime() + hours * 60 * 60 * 1000);

const meta = {
  title: 'Components/DemoBanner',
  component: DemoBanner,
  args: { getNextResetAt: hoursLater(7) },
} satisfies Meta<typeof DemoBanner>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 1시간이 안 남아도 올림해서 1시간으로 보여 준다 */
export const LastHour: Story = { args: { getNextResetAt: hoursLater(0.5) } };

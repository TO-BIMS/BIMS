import type { Meta, StoryObj } from '@storybook/react-vite';

import { Badge } from './badge';

const TONES = [
  'brand',
  'neutral',
  'outline',
  'dark',
  'fe',
  'be',
  'ai',
  'present',
  'success',
  'warning',
  'caution',
  'error',
] as const;

const meta = {
  title: 'Components/Badge',
  component: Badge,
  args: { children: '모집 중', tone: 'brand', size: 'md' },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {};

export const TonesAndSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      {(['md', 'sm', 'table'] as const).map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-8">
          {TONES.map((tone) => (
            <Badge key={tone} tone={tone} size={size}>
              {tone}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
};

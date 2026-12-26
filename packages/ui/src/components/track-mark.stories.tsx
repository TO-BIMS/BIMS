import type { Meta, StoryObj } from '@storybook/react-vite';

import { TrackMark } from './track-mark';

const meta = {
  title: 'Components/TrackMark',
  component: TrackMark,
  args: { code: 'FE' },
} satisfies Meta<typeof TrackMark>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {};

/** FE·BE·AI 말고는 회색, 10자까지 너비가 늘어난다 */
export const CodesAndSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      {(['sm', 'md'] as const).map((size) => (
        <div key={size} className="flex items-center gap-8">
          {['FE', 'BE', 'AI', 'PM', 'DEVOPSTEAM'].map((code) => (
            <TrackMark key={code} code={code} size={size} />
          ))}
        </div>
      ))}
    </div>
  ),
};

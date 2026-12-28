import type { Meta, StoryObj } from '@storybook/react-vite';

import { Logo } from './logo';

const meta = {
  title: 'Components/Logo',
  component: Logo,
} satisfies Meta<typeof Logo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Bims: Story = { args: { brand: 'bims' } };

export const BimsWhite: Story = {
  args: { brand: 'bims-white' },
  decorators: (StoryComponent) => (
    <div className="bg-bg-sidebar p-20">
      <StoryComponent />
    </div>
  ),
};

export const TeamOne: Story = { args: { brand: 'team-one' } };

export const TeamOneWhite: Story = {
  args: { brand: 'team-one-white' },
  decorators: BimsWhite.decorators,
};

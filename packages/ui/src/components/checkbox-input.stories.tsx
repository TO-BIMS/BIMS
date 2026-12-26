import type { Meta, StoryObj } from '@storybook/react-vite';

import { CheckboxInput } from './checkbox-input';

const meta = {
  title: 'Form/CheckboxInput',
  component: CheckboxInput,
} satisfies Meta<typeof CheckboxInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { 'aria-label': '권한' } };

export const Disabled: Story = { args: { 'aria-label': '권한', disabled: true } };

export const CheckedDisabled: Story = {
  args: { 'aria-label': '권한', disabled: true, defaultChecked: true },
};

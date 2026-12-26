import type { Meta, StoryObj } from '@storybook/react-vite';

import { FilePickerButton } from './file-picker-button';

const meta = {
  title: 'Components/FilePickerButton',
  component: FilePickerButton,
  args: {
    accept: '.jpg,.jpeg,.png,.webp,.gif',
    children: '이미지 변경',
    disabled: false,
    onSelect: () => {},
  },
} satisfies Meta<typeof FilePickerButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {};

export const Disabled: Story = { args: { disabled: true } };

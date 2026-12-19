import type { Meta, StoryObj } from '@storybook/react-vite';

import { ICON_TYPES } from '../lib/icon-types';
import { Icon } from './icon';

const meta = {
  title: 'Components/Icon',
  component: Icon,
  argTypes: {
    type: { control: 'select', options: ICON_TYPES },
  },
  args: {
    type: 'menu',
    className: 'size-24 text-text-primary',
  },
} satisfies Meta<typeof Icon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** src/assets/icons에 있는 모든 아이콘. 색은 글자색(currentColor)을 따른다 */
export const All: Story = {
  render: () => (
    <ul className="grid grid-cols-4 gap-16 text-text-primary">
      {ICON_TYPES.map((type) => (
        <li key={type} className="flex flex-col items-center gap-8">
          <Icon type={type} className="size-24" />
          <span className="text-12 leading-[16px] text-text-secondary">{type}</span>
        </li>
      ))}
    </ul>
  ),
};

import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button, buttonVariants } from './button';
import { Icon } from './icon';

const VARIANTS = [
  'primary',
  'outline',
  'outlinePrimary',
  'dark',
  'danger',
  'dangerOutline',
  'link',
  'linkDanger',
] as const;
const SIZES = ['xl', 'lg', 'md', 'sm', 'xs'] as const;

const meta = {
  title: 'Components/Button',
  component: Button,
  args: {
    children: '버튼',
    variant: 'primary',
    size: 'md',
    disabled: false,
  },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    size: { control: 'inline-radio', options: SIZES },
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {};

/** 모양 8개 × 크기 5개. link 모양은 크기와 상관없이 14px 글자만 나온다 */
export const VariantsAndSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      {VARIANTS.map((variant) => (
        <div key={variant} className="flex items-center gap-12">
          {SIZES.map((size) => (
            <Button key={size} variant={variant} size={size}>
              {variant} {size}
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-12">
      {VARIANTS.map((variant) => (
        <Button key={variant} variant={variant} disabled>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const WithIcon: Story = {
  render: () => (
    <Button variant="outline">
      <Icon type="search" className="size-18" />
      검색
    </Button>
  ),
};

export const FullWidth: Story = { args: { className: 'w-full' } };

/** 다른 페이지로 가는 버튼은 링크에 모양만 입힌다 */
export const AsLink: Story = {
  render: () => (
    <div className="flex items-center gap-12">
      <a href="#apply" className={buttonVariants({ variant: 'outlinePrimary' })}>
        신청하기
      </a>
      <a href="#detail" className={buttonVariants({ variant: 'link' })}>
        자세히 보기
      </a>
    </div>
  ),
};

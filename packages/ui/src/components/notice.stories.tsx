import type { Meta, StoryObj } from '@storybook/react-vite';

import { Notice } from './notice';

const meta = {
  title: 'Components/Notice',
  component: Notice,
  args: {
    tone: 'error',
    title: '이미 이 기수에 신청한 이메일입니다.',
    description: '같은 기수에는 한 번만 신청할 수 있습니다.',
  },
} satisfies Meta<typeof Notice>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Error: Story = {};

export const Warning: Story = {
  args: {
    tone: 'warning',
    title: '수강 확정 후에는 전화번호와 성별을 화면에서 보거나 바꿀 수 없습니다.',
    description: undefined,
  },
};

export const Success: Story = {
  args: {
    tone: 'success',
    title: '상세 페이지가 생성되었습니다.',
    description: '/courses/fe/16 에서 확인할 수 있습니다.',
  },
};

export const Info: Story = {
  args: {
    tone: 'info',
    title: '출석 · 지각 · 조퇴 · 퇴실 판정은 일정의 시작 · 종료 시각 기준입니다.',
    description: undefined,
  },
};

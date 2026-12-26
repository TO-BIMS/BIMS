import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from './button';
import { EmptyState } from './empty-state';

const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  args: {
    title: '아직 작성된 글이 없습니다.',
    description: '새 글이 올라오면 이곳에서 볼 수 있습니다.',
  },
} satisfies Meta<typeof EmptyState>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithAction: Story = {
  args: { description: '글쓰기로 첫 뉴스를 올려 보세요.', action: <Button>글쓰기</Button> },
};

export const NoSearchResult: Story = {
  args: {
    icon: 'search',
    title: '검색 결과가 없습니다.',
    description: '다른 검색어로 찾아보세요.',
    action: <Button variant="outline">전체 목록 보기</Button>,
  },
};

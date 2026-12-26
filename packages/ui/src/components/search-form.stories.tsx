import type { Meta, StoryObj } from '@storybook/react-vite';

import { SearchForm } from './search-form';

const meta = {
  title: 'Components/SearchForm',
  component: SearchForm,
  args: {
    defaultValue: '',
    placeholder: '제목으로 검색',
    onSearch: () => {},
  },
  decorators: [
    (Story) => (
      <div className="w-300">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SearchForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

/** 검색어가 있으면 지우기(X) 버튼이 보인다 */
export const WithQuery: Story = {
  args: { defaultValue: '안내' },
};

/** 관리자 목록: 옆 필터(Select xs)와 같은 42px */
export const ExtraSmall: Story = {
  args: { size: 'xs', defaultValue: '안내' },
};

/** 커뮤니티: 제목과 닉네임을 함께 검색 */
export const Community: Story = {
  args: { placeholder: '제목 또는 닉네임으로 검색' },
};

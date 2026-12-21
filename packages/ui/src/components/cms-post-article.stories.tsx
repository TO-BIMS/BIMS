import type { Meta, StoryObj } from '@storybook/react-vite';

import { CmsPostArticle } from './cms-post-article';

const meta = {
  title: 'Components/CmsPostArticle',
  component: CmsPostArticle,
  args: {
    type: 'NEWS',
    title: 'T/O Camp 프론트엔드 과정 새 기수를 모집합니다',
    cohortBadge: null,
    isNew: true,
    publishedAt: '2026-12-12T03:00:00.000Z',
    thumbnailUrl: null,
    contentHtml:
      '<p>새 기수 모집을 시작합니다.</p><h2>지원 방법</h2><p>홈페이지에서 신청해 주세요.</p><blockquote><p>비전공자도 지원할 수 있습니다.</p></blockquote>',
  },
} satisfies Meta<typeof CmsPostArticle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const News: Story = {};

export const Interview: Story = {
  args: {
    type: 'INTERVIEW',
    title: '비전공자에서 프론트엔드 개발자로',
    cohortBadge: 'FE 16',
    isNew: false,
  },
};

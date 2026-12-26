import type { CmsPostType } from '@repo/db/constants';

type CmsPostPage = {
  path: string;
  label: string;
  title: string;
  description: string;
  loadingMessage: string;
};

/** 후기(WEB-05)와 뉴스(WEB-06)는 같은 화면을 쓰고 아래 값만 다르다 */
export const CMS_POST_PAGES: Record<CmsPostType, CmsPostPage> = {
  INTERVIEW: {
    path: '/interviews',
    label: 'INTERVIEW',
    title: '수강생 인터뷰',
    description: '먼저 배운 선배들의 이야기를 모았습니다.',
    loadingMessage: '인터뷰를 불러오는 중입니다…',
  },
  NEWS: {
    path: '/news',
    label: 'NEWS',
    title: '뉴스',
    description: 'T/O Camp의 새 소식을 알려 드립니다.',
    loadingMessage: '뉴스를 불러오는 중입니다…',
  },
};

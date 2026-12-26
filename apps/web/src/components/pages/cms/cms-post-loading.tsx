import type { CmsPostType } from '@repo/db/constants';

import { CMS_POST_PAGES } from '@/lib/constants';

export const CmsPostLoading = ({ type }: { type: CmsPostType }) => (
  <p role="status" className="py-40 text-center text-14 leading-[20px] text-text-secondary">
    {CMS_POST_PAGES[type].loadingMessage}
  </p>
);

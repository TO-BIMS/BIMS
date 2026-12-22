import type { AdminCmsPostDetail } from '@/lib/schema/cms';
import { formatDotDate, formatKstDateTime, toKstDate } from '@/lib/utils/date';

import { CmsPostStatusBadge } from './cms-post-status-badge';

const getDateText = (post: AdminCmsPostDetail) => {
  if (post.status === 'DRAFT') return `마지막 저장 ${formatKstDateTime(post.updatedAt)}`;
  if (post.status === 'HIDDEN')
    return post.hiddenAt && `비공개 처리 ${formatDotDate(toKstDate(post.hiddenAt))}`;
  return post.publishedAt && `게시 ${formatKstDateTime(post.publishedAt)}`;
};

export const CmsPostStatusLine = ({ post }: { post: AdminCmsPostDetail }) => (
  <div className="flex items-center gap-8 text-13 text-text-secondary">
    <span className="font-bold">상태</span>
    <CmsPostStatusBadge status={post.status} />
    <span>{getDateText(post)}</span>
  </div>
);

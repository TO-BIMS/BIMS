import { Badge, buttonVariants } from '@repo/ui';
import Link from 'next/link';

import { CohortChip } from '@/components/ui';
import { CMS_POST_STATUS_LABELS } from '@/lib/constants';
import type { AdminCmsPostListItem } from '@/lib/schema/cms';
import { formatDotDate, toKstDate } from '@/lib/utils/date';

import { CmsPostDeleteButton } from './cms-post-delete-button';

const STATUS_TONES = { DRAFT: 'warning', PUBLISHED: 'success', HIDDEN: 'neutral' } as const;

export const CmsPostTable = ({ posts }: { posts: AdminCmsPostListItem[] }) => (
  <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
    <table className="w-full text-left text-14 whitespace-nowrap text-text-body">
      <thead className="bg-bg-subtle text-13 text-text-secondary">
        <tr>
          <th className="px-20 py-12">제목</th>
          <th className="px-20 py-12">상태</th>
          <th className="px-20 py-12">수정일</th>
          <th className="px-20 py-12">작성자</th>
          <th className="px-20 py-12">관리</th>
        </tr>
      </thead>
      <tbody>
        {posts.map((post) => (
          <tr key={post.id} className="border-t border-border-divider">
            <td className="px-20 py-12 font-bold text-text-primary">
              <div className="flex items-center gap-8">
                {/* 'FE 15'의 앞 글자가 과정 코드다 */}
                {post.cohortBadge && (
                  <CohortChip
                    courseCode={post.cohortBadge.split(' ')[0]!}
                    label={post.cohortBadge}
                  />
                )}
                <span className="break-all whitespace-normal">{post.title}</span>
              </div>
            </td>
            <td className="px-20 py-12">
              <Badge tone={STATUS_TONES[post.status]} size="md">
                {CMS_POST_STATUS_LABELS[post.status]}
              </Badge>
            </td>
            <td className="px-20 py-12">{formatDotDate(toKstDate(post.updatedAt))}</td>
            <td className="px-20 py-12">{post.author.name}</td>
            <td className="px-20 py-12">
              <div className="flex gap-12">
                <Link
                  href={`/cms/posts/${post.id}`}
                  className={buttonVariants({ variant: 'link' })}
                >
                  수정
                </Link>
                <CmsPostDeleteButton postId={post.id} />
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

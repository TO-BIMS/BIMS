import { buttonVariants } from '@repo/ui';
import Link from 'next/link';

import { CohortChip, ListTable } from '@/components/ui';
import type { AdminCmsPostListItem } from '@/lib/schema/cms';
import { formatDotDate, toKstDate } from '@/lib/utils/date';

import { CmsPostDeleteButton } from './cms-post-delete-button';
import { CmsPostStatusBadge } from './cms-post-status-badge';

export const CmsPostTable = ({ posts }: { posts: AdminCmsPostListItem[] }) => (
  <ListTable className="whitespace-nowrap [&>table]:table-auto">
    <thead>
      <tr>
        <th className="w-[40%] py-12 pr-12">제목</th>
        <th className="w-[15%] px-12 py-12">상태</th>
        <th className="w-[15%] px-12 py-12">수정일</th>
        <th className="w-[15%] px-12 py-12">작성자</th>
        <th className="w-[15%] py-12 pr-20 pl-12">관리</th>
      </tr>
    </thead>
    <tbody>
      {posts.map((post) => (
        <tr key={post.id} className="border-t border-border-divider">
          <td className="py-12 pr-12 font-bold text-text-primary">
            <div className="flex items-center gap-8">
              {/* 'FE 15'의 앞 글자가 과정 코드다 */}
              {post.cohortBadge && (
                <CohortChip
                  courseCode={post.cohortBadge.split(' ')[0]!}
                  label={post.cohortBadge}
                  size="table"
                />
              )}
              <span className="break-all whitespace-normal">{post.title}</span>
            </div>
          </td>
          <td className="px-12 py-12">
            <CmsPostStatusBadge status={post.status} size="table" />
          </td>
          <td className="px-12 py-12">{formatDotDate(toKstDate(post.updatedAt))}</td>
          <td className="px-12 py-12">{post.author.name}</td>
          <td className="py-12 pr-20 pl-12">
            <div className="flex gap-8">
              <Link
                href={`/cms/posts/${post.id}`}
                className={buttonVariants({ variant: 'secondary', size: 'table' })}
              >
                수정
              </Link>
              <CmsPostDeleteButton postId={post.id} />
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  </ListTable>
);

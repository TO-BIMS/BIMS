import { utcToKstDate } from '@repo/utils';

import { cn } from '../lib/cn';
import { Badge } from './badge';
import { CmsPostThumbnail } from './cms-post-thumbnail';
import { CohortBadge } from './cohort-badge';
import { richTextContentClass } from './rich-text-editor';

// 공용 본문 클래스는 게시판·에디터도 써서 시안 수치는 여기서만 덧붙인다.
// [&>...] 선택자는 공용 클래스의 [&_p]·[&_h2]보다 우선하고, 목록 안 문단(li p)은 건드리지 않는다
const contentClass = cn(
  richTextContentClass,
  'mt-24 text-17 leading-[1.85] md:mt-32',
  '[&>p+p]:mt-20 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0',
  '[&_h2]:mt-32 [&_h2]:mb-16 [&_h2]:font-heading [&_h2]:text-22 [&_h2]:text-text-primary',
);

export type CmsPostArticleProps = {
  type: 'NEWS' | 'INTERVIEW';
  title: string;
  /** 기수 뱃지 문구('FE 16'). 없으면 그리지 않는다 */
  cohortBadge: string | null;
  isNew: boolean;
  /** ISO 문자열. 한국 날짜로 보인다 */
  publishedAt: string;
  thumbnailUrl: string | null;
  /** sanitize를 거친 HTML만 넣는다 (09번 MUST) */
  contentHtml: string;
};

/** 뉴스·인터뷰 글 카드. web 상세와 admin 미리보기가 같이 쓴다 (09번 "미리보기") */
export const CmsPostArticle = ({
  type,
  title,
  cohortBadge,
  isNew,
  publishedAt,
  thumbnailUrl,
  contentHtml,
}: CmsPostArticleProps) => (
  <article className="mt-24 rounded-xl border-1 border-border-default bg-bg-surface px-28 py-24 md:px-56 md:py-48">
    <p className="mb-10 text-14 leading-[20px] font-bold text-text-link">{type}</p>
    <h1 className="font-ibm-plex text-25 leading-[33px] font-bold wrap-break-word break-keep text-text-primary md:text-34 md:leading-[44px]">
      {title}
    </h1>
    {/* SPEC: 09 "카드 뱃지" NEW는 목록·상세 모두 보인다(상세 시안에는 없지만 명세 우선) */}
    <div className="mt-8 flex min-h-24 items-center gap-8">
      {cohortBadge && <CohortBadge badge={cohortBadge} />}
      {isNew && <Badge tone="brand">NEW</Badge>}
      <time dateTime={publishedAt} className="text-14 leading-[18px] text-text-secondary">
        {utcToKstDate(new Date(publishedAt)).replaceAll('-', '.')}
      </time>
    </div>

    {/* 후기는 이미지가 없으면 자리를 그리지 않고, 뉴스는 기본 이미지를 그린다 */}
    {(thumbnailUrl || type === 'NEWS') && (
      <CmsPostThumbnail
        url={thumbnailUrl}
        className={cn(
          'mt-20 w-full rounded-lg md:mt-32',
          type === 'NEWS' ? 'h-248 md:h-400' : 'h-281 md:h-440',
        )}
      />
    )}

    <div className={contentClass} dangerouslySetInnerHTML={{ __html: contentHtml }} />
  </article>
);

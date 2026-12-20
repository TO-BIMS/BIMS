'use client';

import { cn, richTextContentClass } from '@repo/ui';
import { useMemo } from 'react';

import { sanitizePostHtml } from '@/lib/utils/html';

// 서버가 지운 이미지 자리에 넣는 <span class="deleted-image">(docs/specs/12)를 디자인의 점선 상자로 그린다
const deletedImageClass =
  '[&_.deleted-image]:my-8 [&_.deleted-image]:flex [&_.deleted-image]:min-h-200 [&_.deleted-image]:items-center [&_.deleted-image]:justify-center [&_.deleted-image]:rounded-[12px] [&_.deleted-image]:border-1 [&_.deleted-image]:border-dashed [&_.deleted-image]:border-border-strong [&_.deleted-image]:bg-bg-subtle [&_.deleted-image]:text-14 [&_.deleted-image]:font-bold [&_.deleted-image]:text-text-secondary';

/** 게시글 본문 HTML. 그리기 전에 sanitize한다 (sanitize-post-html.ts 주석 참고) */
export const PostContent = ({ html }: { html: string }) => {
  const safeHtml = useMemo(() => sanitizePostHtml(html), [html]);

  // sanitizePostHtml을 거친 HTML만 넣는다
  return (
    <div
      className={cn(richTextContentClass, 'text-text-body', deletedImageClass)}
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  );
};

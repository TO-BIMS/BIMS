'use client';

import { richTextContentClass } from '@repo/ui';
import { useMemo } from 'react';

import { sanitizePostHtml } from '@/lib/utils/html';

/** 게시글 본문 HTML. 그리기 전에 sanitize한다 (sanitize-post-html.ts 주석 참고) */
export const PostContent = ({ html }: { html: string }) => {
  const safeHtml = useMemo(() => sanitizePostHtml(html), [html]);

  // sanitizePostHtml을 거친 HTML만 넣는다
  return <div className={richTextContentClass} dangerouslySetInnerHTML={{ __html: safeHtml }} />;
};

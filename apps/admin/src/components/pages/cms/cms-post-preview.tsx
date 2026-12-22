'use client';

import { CmsPostArticle, type CmsPostArticleProps } from '@repo/ui';
import { useSyncExternalStore } from 'react';

import { CMS_PREVIEW_STORAGE_KEY } from '@/lib/constants';
import { sanitizeCmsHtml } from '@/lib/utils/html';

// 보관함 내용은 탭이 열린 뒤 바뀌지 않아서 지켜볼 것이 없다
const subscribe = () => () => {};

export const CmsPostPreview = () => {
  const stored = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(CMS_PREVIEW_STORAGE_KEY),
    () => undefined,
  );

  // 서버에는 보관함이 없어서 브라우저가 읽을 때까지 아무것도 그리지 않는다
  if (stored === undefined) return null;

  if (!stored) {
    return (
      <p className="text-15 text-text-secondary">
        미리볼 내용이 없습니다. 편집 화면에서 미리보기를 눌러 주세요.
      </p>
    );
  }

  const preview: CmsPostArticleProps = JSON.parse(stored);

  return (
    // SPEC: 09 web 뉴스·인터뷰 상세와 같은 본문 폭 976px
    <div className="mx-auto w-full max-w-976">
      <p className="text-15 text-text-secondary">미리보기 · 아직 게시된 화면이 아닙니다.</p>
      <CmsPostArticle {...preview} contentHtml={sanitizeCmsHtml(preview.contentHtml)} />
    </div>
  );
};

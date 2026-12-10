'use client';

import { useCallback, useEffect } from 'react';

export const UNSAVED_CHANGES_MESSAGE = '작성 중인 내용이 사라집니다. 페이지를 나갈까요?';

/** 같은 탭에서 다른 페이지로 옮겨 가는 링크 클릭인지 본다 */
const isLeavingLinkClick = (event: MouseEvent) => {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const anchor = (event.target as Element | null)?.closest('a[href]');
  if (!(anchor instanceof HTMLAnchorElement)) return null;
  if (anchor.target && anchor.target !== '_self') return null;
  if (anchor.hasAttribute('download')) return null;
  const url = new URL(anchor.href, window.location.href);
  const isSamePage =
    url.origin === window.location.origin &&
    url.pathname === window.location.pathname &&
    url.search === window.location.search;
  return isSamePage ? null : anchor;
};

/**
 * 작성·수정 중인 내용이 있으면 페이지를 떠나기 전에 확인한다.
 * - 탭 닫기·새로고침: 브라우저 기본 확인 창
 * - 페이지 안 링크 클릭: 확인 창에서 취소하면 이동하지 않는다
 * - 취소 버튼 등 코드로 나갈 때: 돌려주는 confirmLeave()로 확인한다
 * 브라우저 뒤로 가기 버튼은 App Router에서 막을 방법이 없어 확인하지 않는다.
 */
export const useUnsavedChanges = (isDirty: boolean) => {
  useEffect(() => {
    if (!isDirty) return undefined;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    // 캡처 단계에서 먼저 받아, 취소하면 Next.js Link의 이동 처리까지 막는다
    const handleClick = (event: MouseEvent) => {
      if (!isLeavingLinkClick(event)) return;
      if (window.confirm(UNSAVED_CHANGES_MESSAGE)) return;
      event.preventDefault();
      event.stopPropagation();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('click', handleClick, true);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('click', handleClick, true);
    };
  }, [isDirty]);

  return useCallback(
    () => !isDirty || window.confirm(UNSAVED_CHANGES_MESSAGE),
    [isDirty],
  );
};

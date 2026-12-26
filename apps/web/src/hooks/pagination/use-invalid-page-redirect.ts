'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { getListHref } from '@/lib/utils/pagination';

type InvalidPageRedirectParams = {
  /** 목록 주소 (예: '/board') */
  path: string;
  q: string;
  /** 주소의 page 값 그대로(없으면 null) */
  rawPage: string | null;
  /** 응답의 totalPages로 계산한 실제 쪽 번호 */
  currentPage: number;
  /** 목록 응답을 받았는지. 받기 전에는 마지막 쪽을 몰라 판단하지 않는다 */
  isLoaded: boolean;
};

/** 범위를 벗어난 page 값이면 주소를 1쪽으로 맞춘다. 맞추는 동안 true를 돌려준다 */
export const useInvalidPageRedirect = ({
  path,
  q,
  rawPage,
  currentPage,
  isLoaded,
}: InvalidPageRedirectParams) => {
  const router = useRouter();
  const isInvalidPage = isLoaded && rawPage !== null && String(currentPage) !== rawPage;

  useEffect(() => {
    if (isInvalidPage) router.replace(getListHref(path, q));
  }, [isInvalidPage, path, q, router]);

  return isInvalidPage;
};

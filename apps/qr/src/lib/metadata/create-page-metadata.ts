import { CAMP_OG_IMAGE } from '@repo/ui';
import { createMetadata } from '@repo/utils';
import type { Metadata } from 'next';

export const createPageMetadata = (title?: string): Metadata =>
  createMetadata({
    siteName: 'T/O Camp',
    title,
    description: 'T/O Camp 수강생이 QR로 입실과 퇴실을 기록하는 페이지입니다.',
    image: CAMP_OG_IMAGE,
    isIndexable: false,
  });

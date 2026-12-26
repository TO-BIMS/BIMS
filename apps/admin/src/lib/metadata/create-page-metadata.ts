import { createMetadata } from '@repo/utils';
import type { Metadata } from 'next';

/** 관리자는 검색과 공유에 노출하지 않아 제목만 넣는다 (2026-12-27 PM 결정). 제목에 수강생·신청자 이름을 쓰지 않는다 */
export const createPageMetadata = (title?: string): Metadata =>
  createMetadata({ siteName: 'BIMS 관리자', title, isIndexable: false });

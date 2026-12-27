import { TEAM_ONE_OG_IMAGE_SRC } from '@repo/ui';
import { createMetadata } from '@repo/utils';
import type { Metadata } from 'next';

export const createPageMetadata = (title?: string): Metadata =>
  createMetadata({
    siteName: 'T/O',
    title,
    description: '부트캠프 운영을 하나로 관리하는 BIMS와 이 프로젝트를 만든 팀 T/O를 소개합니다.',
    imageUrl: TEAM_ONE_OG_IMAGE_SRC,
    isIndexable: true,
  });

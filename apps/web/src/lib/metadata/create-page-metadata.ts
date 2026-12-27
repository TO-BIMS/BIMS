import { CAMP_OG_IMAGE_SRC } from '@repo/ui';
import { createMetadata } from '@repo/utils';
import type { Metadata } from 'next';

const DEFAULT_DESCRIPTION =
  'T/O Camp는 팀 프로젝트용 데모 부트캠프입니다. 과정 안내부터 수강신청, 수강 확정, QR 출결까지 체험할 수 있습니다.';

type PageMetadata = {
  title?: string;
  description?: string;
  imageUrl?: string | null;
  isIndexable: boolean;
};

export const createPageMetadata = ({
  title,
  description,
  imageUrl,
  isIndexable,
}: PageMetadata): Metadata =>
  createMetadata({
    siteName: 'T/O Camp',
    title,
    description: description || DEFAULT_DESCRIPTION,
    imageUrl: imageUrl ?? CAMP_OG_IMAGE_SRC,
    // Staging(dev.bims.kr)과 Preview가 검색에 나오지 않게 운영에서만 노출한다
    isIndexable: isIndexable && process.env.VERCEL_ENV === 'production',
  });

import { PageContainer } from '@repo/ui';
import type { Metadata } from 'next';

import { CmsPostPreview } from '@/components/pages/cms';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';

export const generateMetadata = (): Metadata => createPageMetadata('미리보기');

const CmsPostPreviewPage = async () => {
  await requirePageAccess('CMS');

  return (
    <PageContainer variant="admin">
      <CmsPostPreview />
    </PageContainer>
  );
};

export default CmsPostPreviewPage;

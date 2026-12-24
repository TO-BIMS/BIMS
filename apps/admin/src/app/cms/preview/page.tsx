import { PageContainer } from '@repo/ui';

import { CmsPostPreview } from '@/components/pages/cms';
import { requirePageAccess } from '@/lib/auth';

const CmsPostPreviewPage = async () => {
  await requirePageAccess('CMS');

  return (
    <PageContainer variant="admin">
      <CmsPostPreview />
    </PageContainer>
  );
};

export default CmsPostPreviewPage;

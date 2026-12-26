import { PageContainer } from '@repo/ui';

import { ReportPreview } from '@/components/pages/reports';
import { requirePageAccess } from '@/lib/auth';

const ReportPreviewPage = async () => {
  await requirePageAccess('REPORTS');

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <ReportPreview />
    </PageContainer>
  );
};

export default ReportPreviewPage;

import { PageContainer } from '@repo/ui';
import type { Metadata } from 'next';

import { ReportPreview } from '@/components/pages/reports';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';

export const generateMetadata = (): Metadata => createPageMetadata('보고서 미리보기');

const ReportPreviewPage = async () => {
  await requirePageAccess('REPORTS');

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <ReportPreview />
    </PageContainer>
  );
};

export default ReportPreviewPage;

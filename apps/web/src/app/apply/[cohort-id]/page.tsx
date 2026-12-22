import { PageContainer } from '@repo/ui';
import { notFound } from 'next/navigation';

import { ApplyContent, sampleApplyForms } from '@/components/pages/apply';

const ApplyPage = async ({ params }: PageProps<'/apply/[cohort-id]'>) => {
  const { 'cohort-id': cohortId } = await params;
  const applyForm = sampleApplyForms.get(cohortId);
  if (!applyForm) notFound();

  return (
    <PageContainer>
      <ApplyContent {...applyForm} />
    </PageContainer>
  );
};

export default ApplyPage;

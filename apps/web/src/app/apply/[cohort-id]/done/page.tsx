import { PageContainer } from '@repo/ui';
import { notFound } from 'next/navigation';

import { ApplyDone, sampleApplyForms } from '@/components/pages/apply';

const ApplyDonePage = async ({ params }: PageProps<'/apply/[cohort-id]/done'>) => {
  const { 'cohort-id': cohortId } = await params;
  const applyForm = sampleApplyForms.get(cohortId);
  if (!applyForm) notFound();

  return (
    <PageContainer>
      <ApplyDone course={applyForm.course} cohort={applyForm.cohort} />
    </PageContainer>
  );
};

export default ApplyDonePage;

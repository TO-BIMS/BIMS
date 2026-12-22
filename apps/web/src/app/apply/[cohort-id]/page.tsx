import { idSchema } from '@repo/db/schemas';
import { PageContainer } from '@repo/ui';
import { notFound } from 'next/navigation';

import { ApplyContent } from '@/components/pages/apply';
import { getApplyForm } from '@/lib/server/applications';
import { nullOnApiError } from '@/lib/server/errors';

const ApplyPage = async ({ params }: PageProps<'/apply/[cohort-id]'>) => {
  const { 'cohort-id': cohortId } = await params;
  // 형식이 틀린 id로 조회하면 DB 오류(500)가 나서 먼저 막는다
  if (!idSchema.safeParse(cohortId).success) notFound();
  const applyForm = await getApplyForm(cohortId).catch(nullOnApiError);
  if (!applyForm) notFound();

  return (
    <PageContainer>
      <ApplyContent {...applyForm} />
    </PageContainer>
  );
};

export default ApplyPage;

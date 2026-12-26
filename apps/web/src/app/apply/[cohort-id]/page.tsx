import { idSchema } from '@repo/db/schemas';
import { PageContainer } from '@repo/ui';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ApplyContent } from '@/components/pages/apply';
import { createPageMetadata } from '@/lib/metadata';
import { getApplyForm } from '@/lib/server/applications';
import { nullOnApiError } from '@/lib/server/errors';

const findApplyForm = async (cohortId: string) => {
  // 형식이 틀린 id로 조회하면 DB 오류(500)가 나서 먼저 막는다
  if (!idSchema.safeParse(cohortId).success) return null;
  return getApplyForm(cohortId).catch(nullOnApiError);
};

export const generateMetadata = async ({
  params,
}: PageProps<'/apply/[cohort-id]'>): Promise<Metadata> => {
  const applyForm = await findApplyForm((await params)['cohort-id']);
  return createPageMetadata({
    title: applyForm ? `${applyForm.cohort.name} 수강신청` : undefined,
    isIndexable: false,
  });
};

const ApplyPage = async ({ params }: PageProps<'/apply/[cohort-id]'>) => {
  const { 'cohort-id': cohortId } = await params;
  const applyForm = await findApplyForm(cohortId);
  if (!applyForm) notFound();

  return (
    <PageContainer>
      <ApplyContent {...applyForm} />
    </PageContainer>
  );
};

export default ApplyPage;

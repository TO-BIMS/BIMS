import { PageContainer } from '@repo/ui';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { TeamForm } from '@/components/pages/cohort-detail';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { getTeamFormData } from '@/lib/server/cohort-detail';

export const generateMetadata = (): Metadata => createPageMetadata('팀 등록');

const TeamNewPage = async ({
  params,
}: PageProps<'/cohorts/[id]/team-projects/[teamProjectId]/teams/new'>) => {
  await requirePageAccess('ASSIGNMENTS');
  const { id, teamProjectId } = await params;
  const data = await getTeamFormData(id, teamProjectId);
  if (!data) notFound();

  return (
    <PageContainer variant="admin">
      <TeamForm {...data} />
    </PageContainer>
  );
};

export default TeamNewPage;

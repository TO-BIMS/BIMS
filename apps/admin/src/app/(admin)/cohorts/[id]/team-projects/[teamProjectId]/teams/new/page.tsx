import { PageContainer } from '@repo/ui';
import { notFound } from 'next/navigation';

import { TeamForm } from '@/components/pages/cohort-detail';
import { requirePageAccess } from '@/lib/auth';
import { getTeamFormData } from '@/lib/server/cohort-detail';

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

import { PageContainer } from '@repo/ui';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { TeamForm } from '@/components/pages/cohort-detail';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { getTeamFormData } from '@/lib/server/cohort-detail';

export const generateMetadata = (): Metadata => createPageMetadata('팀 수정');

const TeamEditPage = async ({
  params,
}: PageProps<'/cohorts/[id]/team-projects/[teamProjectId]/teams/[teamId]/edit'>) => {
  await requirePageAccess('ASSIGNMENTS');
  const { id, teamProjectId, teamId } = await params;
  const data = await getTeamFormData(id, teamProjectId);
  const team = data?.teamProject.teams.find((item) => item.id === teamId);
  if (!data || !team) notFound();

  return (
    <PageContainer variant="admin">
      <TeamForm {...data} team={team} />
    </PageContainer>
  );
};

export default TeamEditPage;

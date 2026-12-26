'use client';

import { Button, buttonVariants, EmptyState, useModal } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { BlockLoading, ErrorState, ErrorToast } from '@/components/ui';
import { useTeamProjects } from '@/hooks/cohort-detail';
import { useErrorToast } from '@/hooks/ui';
import { formatDotDate } from '@/lib/utils/date';

import { CohortDetailTabs } from './cohort-detail-tabs';
import { RoundTabs } from './round-tabs';
import { TeamCard } from './team-card';
import { TeamProjectModal } from './team-project-modal';

type CohortTeamProjectsProps = { cohortId: string; cohortBadge: string; canEdit: boolean };

/** 팀 프로젝트 탭 */
export const CohortTeamProjects = ({ cohortId, cohortBadge, canEdit }: CohortTeamProjectsProps) => {
  const { data: teamProjects, error, isPending, refetch } = useTeamProjects(cohortId);
  const searchParams = useSearchParams();
  const { message, showError } = useErrorToast();

  // round가 없거나 그 차수가 없으면 가장 최근 차수를 보여 준다 (19번)
  const latest = teamProjects?.at(-1);
  const current =
    teamProjects?.find(({ round }) => String(round) === searchParams.get('round')) ?? latest;

  // SPEC: 19 PM 결정(2026-12-25) 팀 등록·수정 페이지에서 보던 차수로 돌아오도록 주소에 둔다
  // 페이지를 다시 받지 않게 주소만 바꾼다 (useSearchParams가 따라 바뀐다)
  const showRound = (round: number) =>
    window.history.replaceState(null, '', `?tab=team-projects&round=${round}`);

  const createModal = useModal((close) => (
    <TeamProjectModal
      cohortId={cohortId}
      cohortBadge={cohortBadge}
      teamProject={null}
      round={(latest?.round ?? 0) + 1}
      onSaved={({ round }) => showRound(round)}
      onError={showError}
      onClose={close}
    />
  ));
  const editModal = useModal(
    (close) =>
      current && (
        <TeamProjectModal
          cohortId={cohortId}
          cohortBadge={cohortBadge}
          teamProject={current}
          round={current.round}
          onError={showError}
          onClose={close}
        />
      ),
  );

  return (
    <>
      <CohortDetailTabs
        cohortId={cohortId}
        tab="team-projects"
        action={
          canEdit && (
            <Button size="md" onClick={createModal.open} disabled={!teamProjects}>
              차수 등록
            </Button>
          )
        }
      />
      {isPending && <BlockLoading />}
      {!isPending && !teamProjects && (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      )}
      {teamProjects?.length === 0 && (
        <EmptyState
          title="등록한 차수가 없습니다."
          description="팀 프로젝트를 쓰지 않는 기수라면 차수를 만들지 않아도 됩니다."
        />
      )}
      {teamProjects && current && (
        <div className="flex flex-col gap-16">
          <div className="flex items-start justify-between gap-24">
            <RoundTabs
              rounds={teamProjects}
              currentId={current.id}
              onChange={(id) => showRound(teamProjects.find((item) => item.id === id)!.round)}
            />
            {canEdit && (
              <div className="flex shrink-0 gap-8">
                <Button variant="secondary" size="sm" onClick={editModal.open}>
                  차수 수정
                </Button>
                <Link
                  href={`/cohorts/${cohortId}/team-projects/${current.id}/teams/new`}
                  className={buttonVariants({ variant: 'secondary', size: 'sm' })}
                >
                  팀 등록
                </Link>
              </div>
            )}
          </div>
          <div className="flex items-baseline gap-12">
            <h2 className="min-w-0 text-19 leading-[28px] font-bold break-words text-text-primary">
              {current.title}
            </h2>
            <p className="shrink-0 text-14 text-text-secondary">
              {formatDotDate(current.startDate)} ~ {formatDotDate(current.endDate)}
            </p>
          </div>
          {current.teams.length === 0 ? (
            <EmptyState title="등록한 팀이 없습니다." />
          ) : (
            <div className="grid grid-cols-2 items-start gap-16">
              {current.teams.map((team) => (
                <TeamCard
                  key={team.id}
                  cohortId={cohortId}
                  teamProjectId={current.id}
                  team={team}
                  canEdit={canEdit}
                  onError={showError}
                />
              ))}
            </div>
          )}
        </div>
      )}
      {createModal.modal}
      {editModal.modal}
      <ErrorToast message={message} />
    </>
  );
};

import { buttonVariants, Icon } from '@repo/ui';
import Link from 'next/link';

import { ProgressBar } from '@/components/ui';
import type { Team } from '@/lib/schema/cohort-detail';

import { TeamDeleteButton } from './team-delete-button';

type TeamCardProps = {
  cohortId: string;
  teamProjectId: string;
  team: Team;
  canEdit: boolean;
  onError: (message: string) => void;
};

const TERM_CLASS = 'w-62 shrink-0 text-text-secondary';

/** 팀 하나. 비어 있는 값은 줄째 그리지 않는다 (19번) */
export const TeamCard = ({ cohortId, teamProjectId, team, canEdit, onError }: TeamCardProps) => {
  const links = [
    { label: '저장소', url: team.repoUrl },
    { label: '서비스', url: team.siteUrl },
  ].filter(({ url }) => url !== null);

  return (
    <article className="flex min-w-0 flex-col gap-12 rounded-lg border-1 border-border-default bg-bg-surface px-22 py-20 text-14 leading-[20px] text-text-primary">
      <div className="flex items-start justify-between gap-16">
        <h3 className="min-w-0 text-16 leading-[34px] font-bold break-words">
          {team.number}팀{team.name && ` · ${team.name}`}
        </h3>
        {canEdit && (
          <div className="flex shrink-0 gap-6">
            <Link
              href={`/cohorts/${cohortId}/team-projects/${teamProjectId}/teams/${team.id}/edit`}
              aria-label={`${team.number}팀 수정`}
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
              수정
            </Link>
            <TeamDeleteButton
              cohortId={cohortId}
              teamProjectId={teamProjectId}
              team={team}
              onError={onError}
            />
          </div>
        )}
      </div>
      <dl className="flex flex-col gap-12">
        {team.projectName && (
          <div className="flex gap-12">
            <dt className={TERM_CLASS}>프로젝트</dt>
            <dd className="min-w-0 font-bold break-words">{team.projectName}</dd>
          </div>
        )}
        {team.topic && (
          <div className="flex gap-12">
            <dt className={TERM_CLASS}>주제</dt>
            <dd className="min-w-0 break-words">{team.topic}</dd>
          </div>
        )}
        {links.length > 0 && (
          <div className="flex gap-12">
            <dt className={TERM_CLASS}>주소</dt>
            <dd className="flex gap-16">
              {links.map(({ label, url }) => (
                <a
                  key={label}
                  href={url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 font-bold text-text-link hover:underline"
                >
                  {label}
                  <Icon type="external-link" className="size-14" />
                </a>
              ))}
            </dd>
          </div>
        )}
        <div className="flex gap-12">
          <dt className={TERM_CLASS}>진척률</dt>
          <dd className="flex min-w-0 flex-1 items-center gap-12">
            <ProgressBar value={team.progress} />
            <span className="w-42 shrink-0 text-right font-bold">{team.progress}%</span>
          </dd>
        </div>
        {team.memo && (
          <div className="flex gap-12">
            <dt className={TERM_CLASS}>메모</dt>
            <dd className="min-w-0 break-words whitespace-pre-wrap text-text-body">{team.memo}</dd>
          </div>
        )}
      </dl>
      {team.members.length > 0 && (
        <ul
          aria-label="팀원"
          className="flex flex-wrap gap-6 border-t-1 border-border-divider pt-12 text-13 leading-[18px]"
        >
          {team.members.map(({ studentId, name, role, dropped }) => (
            <li key={studentId} className="rounded-sm bg-bg-subtle px-10 py-6 text-text-secondary">
              <span className={dropped ? undefined : 'font-bold text-text-primary'}>{name}</span>{' '}
              {role}
              {dropped && ' · 하차'}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
};

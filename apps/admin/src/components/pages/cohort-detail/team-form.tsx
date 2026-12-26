'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  Badge,
  Button,
  buttonVariants,
  Icon,
  Notice,
  NumberField,
  TextareaField,
  TextField,
} from '@repo/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { useCreateTeam, useUpdateTeam } from '@/hooks/cohort-detail';
import {
  teamFormSchema,
  type CohortStudent,
  type Team,
  type TeamFormValues,
  type TeamProject,
} from '@/lib/schema/cohort-detail';

import { AutoNumber } from './auto-number';
import { TeamMembersSection } from './team-members-section';

type TeamFormProps = {
  cohort: { id: string; badge: string };
  teamProject: TeamProject;
  /** 이 기수의 수강생(하차 포함) */
  students: CohortStudent[];
  /** 없으면 등록 */
  team?: Team;
};

/** 팀원 줄 아래에 붙일 오류. 그 밖의 오류는 버튼 위 안내로 보여 준다 */
const getMembersError = (error: unknown) => {
  if (!(error instanceof ApiError)) return undefined;
  if (error.code === 'STUDENT_ALREADY_IN_TEAM') return error.message;
  return error.fields?.members;
};

/** 팀 등록·수정 */
export const TeamForm = ({ cohort, teamProject, students, team }: TeamFormProps) => {
  const router = useRouter();
  const createTeam = useCreateTeam(cohort.id, teamProject.id);
  const updateTeam = useUpdateTeam(cohort.id, teamProject.id, team?.id ?? '');
  const { mutate, isPending, isSuccess, error } = team ? updateTeam : createTeam;
  const form = useForm<TeamFormValues>({
    resolver: zodResolver(teamFormSchema),
    mode: 'onBlur',
    defaultValues: {
      name: team?.name ?? '',
      projectName: team?.projectName ?? '',
      topic: team?.topic ?? '',
      repoUrl: team?.repoUrl ?? '',
      siteUrl: team?.siteUrl ?? '',
      progress: team?.progress ?? 0,
      memo: team?.memo ?? '',
      members: team?.members.map(({ studentId, role }) => ({ studentId, role })) ?? [],
    },
  });
  const { control, getValues, handleSubmit, setError, setValue } = form;
  const number = team?.number ?? Math.max(0, ...teamProject.teams.map((item) => item.number)) + 1;
  // 보던 차수로 돌아간다
  const backHref = `/cohorts/${cohort.id}?tab=team-projects&round=${teamProject.round}`;

  // SPEC: 19 PM 결정(2026-12-25) 진척률을 비우고 벗어나면 0으로 바꾼다
  const fillEmptyProgress = () => {
    if (getValues('progress') === null) setValue('progress', 0, { shouldValidate: true });
  };

  const save = (values: TeamFormValues) =>
    mutate(
      {
        // 서버는 선택 항목의 빈 문자열을 받지 않는다
        name: values.name || null,
        projectName: values.projectName || null,
        topic: values.topic || null,
        repoUrl: values.repoUrl || null,
        siteUrl: values.siteUrl || null,
        progress: values.progress,
        memo: values.memo || null,
        members: values.members,
      },
      {
        onSuccess: () => {
          router.push(backHref);
          // 저장 전 값으로 그린 이 화면을 버린다. 없으면 뒤로 가기로 돌아왔을 때 옛 값이 보인다
          router.refresh();
        },
        onError: (saveError) => {
          const message = getMembersError(saveError);
          if (message) setError('members', { message });
        },
      },
    );

  return (
    <form onSubmit={handleSubmit(save)} noValidate className="flex flex-col gap-24">
      <div className="flex flex-col items-start gap-16">
        <Link href={backHref} className={buttonVariants({ variant: 'link', className: 'text-15' })}>
          <Icon type="chevron-left" className="size-16" />팀 프로젝트
        </Link>
        <h1 className="flex items-center gap-12 font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          {team ? '팀 수정' : '팀 등록'}
          <span className="flex gap-6">
            <Badge tone="brand">{cohort.badge}</Badge>
            <Badge tone="brand">{teamProject.round}차</Badge>
          </span>
        </h1>
      </div>

      <section className="flex flex-col gap-24 rounded-lg border-1 border-border-default bg-bg-surface p-28">
        <h2 className="text-17 leading-[26px] font-bold text-text-primary">팀 정보</h2>
        <div className="grid grid-cols-2 gap-x-40 gap-y-20 *:min-w-0">
          <AutoNumber label="팀 번호" value={`${number}팀`} />
          {/* 필드의 onBlur 검증보다 먼저 0을 넣어야 오류 문구가 뜨지 않는다 */}
          <div onBlurCapture={fillEmptyProgress}>
            <NumberField
              control={control}
              name="progress"
              label="진척률 (0~100)"
              min={0}
              max={100}
            />
          </div>
          <TextField
            control={control}
            name="name"
            label="팀 명칭"
            maxLength={30}
            placeholder="30자 이내"
            autoComplete="off"
          />
          <TextField
            control={control}
            name="projectName"
            label="프로젝트 이름"
            maxLength={50}
            placeholder="50자 이내"
            autoComplete="off"
          />
          <div className="col-span-2">
            <TextField
              control={control}
              name="topic"
              label="주제"
              maxLength={200}
              placeholder="200자 이내"
              autoComplete="off"
            />
          </div>
          <TextField
            control={control}
            name="repoUrl"
            label="저장소 주소"
            maxLength={500}
            placeholder="https://"
            autoComplete="off"
          />
          <TextField
            control={control}
            name="siteUrl"
            label="서비스 주소"
            maxLength={500}
            placeholder="https://"
            autoComplete="off"
          />
          <div className="col-span-2">
            <TextareaField
              control={control}
              name="memo"
              label="메모"
              maxLength={2000}
              placeholder="2,000자 이내"
            />
          </div>
        </div>
      </section>

      <TeamMembersSection
        form={form}
        otherTeams={teamProject.teams.filter(({ id }) => id !== team?.id)}
        students={students}
        savedMembers={team?.members ?? []}
      />

      {error && !getMembersError(error) && <Notice tone="error" title={error.message} />}
      <div className="flex justify-end gap-8">
        {/* 성공한 뒤 화면이 바뀔 때까지도 막아 두 번 등록되지 않게 한다 */}
        <Button type="submit" disabled={isPending || isSuccess}>
          {team ? '저장' : '등록'}
        </Button>
        <Link href={backHref} className={buttonVariants({ variant: 'outline' })}>
          취소
        </Link>
      </div>
    </form>
  );
};

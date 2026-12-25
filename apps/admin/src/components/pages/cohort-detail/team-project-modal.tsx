'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Badge, Button, DateField, FieldError, ModalTemplate, TextField } from '@repo/ui';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { ModalCancelButton } from '@/components/ui';
import {
  useCreateTeamProject,
  useDeleteTeamProject,
  useUpdateTeamProject,
} from '@/hooks/cohort-detail';
import {
  teamProjectFormSchema,
  type TeamProject,
  type TeamProjectRequest,
} from '@/lib/schema/cohort-detail';

import { AutoNumber } from './auto-number';

const FORM_ID = 'team-project-form';

type TeamProjectModalProps = {
  cohortId: string;
  cohortName: string;
  /** null이면 등록 */
  teamProject: TeamProject | null;
  round: number;
  onSaved?: (teamProject: TeamProject) => void;
  /** 삭제가 막힌 이유. 토스트가 모달 뒤에 가려지지 않게 모달을 닫고 알린다 */
  onError: (message: string) => void;
  onClose: () => void;
};

/** 차수 등록·수정. 수정에서는 삭제도 한다. useModal의 내용으로 쓴다 */
export const TeamProjectModal = ({
  cohortId,
  cohortName,
  teamProject,
  round,
  onSaved,
  onError,
  onClose,
}: TeamProjectModalProps) => {
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const createMutation = useCreateTeamProject(cohortId);
  const updateMutation = useUpdateTeamProject(cohortId, teamProject?.id ?? '');
  const deleteMutation = useDeleteTeamProject(cohortId, teamProject?.id ?? '');
  const { mutate, isPending, error } = teamProject ? updateMutation : createMutation;
  const { control, handleSubmit } = useForm<TeamProjectRequest>({
    resolver: zodResolver(teamProjectFormSchema),
    mode: 'onBlur',
    defaultValues: {
      title: teamProject?.title ?? '',
      startDate: teamProject?.startDate ?? '',
      endDate: teamProject?.endDate ?? '',
    },
  });

  const save = (values: TeamProjectRequest) =>
    mutate(values, {
      onSuccess: (saved) => {
        onSaved?.(saved);
        onClose();
      },
    });

  // 모달을 겹치면 Esc 한 번에 모두 닫힐 수 있어 같은 모달의 내용만 바꾼다. 입력값은 폼에 남는다
  if (isConfirmingDelete) {
    return (
      <ModalTemplate
        isPending={deleteMutation.isPending}
        title="차수 삭제"
        description="이 차수를 삭제할까요? 삭제하면 되돌릴 수 없습니다."
        actions={
          <>
            <Button
              variant="danger"
              onClick={() =>
                deleteMutation.mutate(undefined, {
                  onError: (deleteError) => onError(deleteError.message),
                  onSettled: onClose,
                })
              }
              disabled={deleteMutation.isPending}
            >
              삭제
            </Button>
            <ModalCancelButton
              onClick={() => setIsConfirmingDelete(false)}
              disabled={deleteMutation.isPending}
            />
          </>
        }
      />
    );
  }

  return (
    <ModalTemplate
      isPending={isPending}
      className="w-600"
      title={
        <>
          {teamProject ? '차수 수정' : '차수 등록'}
          <Badge tone="brand">{cohortName}</Badge>
        </>
      }
      actions={
        <>
          {teamProject && (
            <Button
              variant="dangerOutline"
              className="mr-auto"
              onClick={() => setIsConfirmingDelete(true)}
              disabled={isPending}
            >
              차수 삭제
            </Button>
          )}
          <Button type="submit" form={FORM_ID} disabled={isPending}>
            {teamProject ? '저장' : '등록'}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            취소
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit(save)} noValidate className="flex flex-col gap-20">
        <AutoNumber label="차수" value={`${round}차`} />
        <TextField
          control={control}
          name="title"
          label="차수 이름"
          required
          maxLength={50}
          placeholder={`예: ${round}차 팀 프로젝트 (50자 이내)`}
        />
        <div className="grid grid-cols-2 gap-14">
          <DateField control={control} name="startDate" label="시작일" required />
          <DateField control={control} name="endDate" label="종료일" required />
        </div>
        <FieldError message={error?.message} />
      </form>
    </ModalTemplate>
  );
};

import { Button, FieldError, SelectField, TextField, type SelectOption } from '@repo/ui';
import { useFieldArray, type UseFormReturn } from 'react-hook-form';

import type { CohortStudent, Team, TeamFormValues } from '@/lib/schema/cohort-detail';

const MEMBER_MAX = 20;

type TeamMembersSectionProps = {
  form: UseFormReturn<TeamFormValues>;
  /** 같은 차수의 다른 팀 */
  otherTeams: Team[];
  students: CohortStudent[];
  savedMembers: Team['members'];
};

export const TeamMembersSection = ({
  form,
  otherTeams,
  students,
  savedMembers,
}: TeamMembersSectionProps) => {
  const {
    control,
    formState: { errors },
  } = form;
  const { fields, append, remove } = useFieldArray({ control, name: 'members' });

  const options: SelectOption[] = [];
  for (const { id, name, status } of students) {
    const isSaved = savedMembers.some(({ studentId }) => studentId === id);
    const otherTeam = otherTeams.find(({ members }) =>
      members.some(({ studentId }) => studentId === id),
    );
    if (status === 'DROPPED') {
      // SPEC: 19 PM 결정(2026-12-25) 하차한 수강생은 원래 있던 팀에서만 고를 수 있다
      if (isSaved) options.push({ value: id, label: `${name} (하차)` });
    } else if (otherTeam) {
      options.push({ value: id, label: `${name} (${otherTeam.number}팀)`, disabled: true });
    } else {
      options.push({ value: id, label: name });
    }
  }

  return (
    <section className="flex flex-col gap-16 rounded-lg border-1 border-border-default bg-bg-surface p-28">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-8">
          <h2 className="text-17 leading-[26px] font-bold text-text-primary">팀원</h2>
          <p className="text-13 text-text-secondary">최대 {MEMBER_MAX}명 · 역할 20자 이내</p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          disabled={fields.length >= MEMBER_MAX}
          onClick={() => append({ studentId: '', role: '' })}
        >
          + 팀원 추가
        </Button>
      </div>
      {fields.length > 0 && (
        <ul className="flex flex-col gap-8">
          {fields.map(({ id }, index) => (
            <li key={id} className="flex items-start gap-8">
              <div className="min-w-0 flex-1">
                <SelectField
                  control={control}
                  name={`members.${index}.studentId`}
                  label={`팀원 ${index + 1} 수강생`}
                  hideLabel
                  placeholder="수강생 선택"
                  options={options}
                />
              </div>
              <div className="min-w-0 flex-1">
                <TextField
                  control={control}
                  name={`members.${index}.role`}
                  label={`팀원 ${index + 1} 역할`}
                  hideLabel
                  maxLength={20}
                  placeholder="역할 (예: 팀장)"
                  autoComplete="off"
                />
              </div>
              <Button
                variant="outline"
                className="mt-2"
                aria-label={`팀원 ${index + 1} 빼기`}
                onClick={() => remove(index)}
              >
                빼기
              </Button>
            </li>
          ))}
        </ul>
      )}
      <FieldError message={errors.members?.root?.message ?? errors.members?.message} />
    </section>
  );
};

import type { AdminRef } from '@repo/db/schemas';
import { MultiSelectField, Notice } from '@repo/ui';
import type { Control } from 'react-hook-form';

import { useAdminUserOptions } from '@/hooks/admin-users';
import type { AdminUserOption } from '@/lib/schema/admin-users';
import type { AdminCohortDetail, CohortFormValues } from '@/lib/schema/cohorts';

/** 이미 저장된 담당자는 비활성화되거나 역할이 바뀌어 목록에 없어도 보여 주고 유지한다 (04번) */
const toOptions = (candidates: AdminUserOption[], saved: AdminRef[] = []) => {
  const ids = candidates.map(({ id }) => id);
  const missing = saved.filter(({ id }) => !ids.includes(id));
  return [...candidates, ...missing].map(({ id, name }) => ({ value: id, label: name }));
};

type CohortStaffSectionProps = {
  control: Control<CohortFormValues>;
  cohort?: AdminCohortDetail;
};

export const CohortStaffSection = ({ control, cohort }: CohortStaffSectionProps) => {
  const { data = [], error } = useAdminUserOptions();

  return (
    <section className="flex flex-col gap-20 rounded-lg border-1 border-border-default bg-bg-surface p-28">
      <h2 className="text-17 leading-[26px] font-bold text-text-primary">담당자</h2>
      {error && <Notice tone="error" title={error.message} />}
      <MultiSelectField
        control={control}
        name="classManagerIds"
        label="담당 클래스 매니저 (선택, 여러 명)"
        placeholder="관리자 계정에서 선택"
        options={toOptions(
          data.filter(({ role }) => role === 'manager'),
          cohort?.classManagers,
        )}
      />
      <MultiSelectField
        control={control}
        name="adminIds"
        label="담당 관리자 (선택, 여러 명)"
        placeholder="관리자 계정에서 선택"
        options={toOptions(
          data.filter(({ role }) => role === 'admin'),
          cohort?.admins,
        )}
        description="manager · admin 활성 계정에서 최대 10명까지 고를 수 있습니다. 담당자로 지정해도 권한은 그대로입니다."
      />
    </section>
  );
};

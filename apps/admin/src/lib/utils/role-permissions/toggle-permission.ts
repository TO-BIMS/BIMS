import type { AdminPermission } from '@repo/db/constants';

/** 권한 하나를 켜거나 끈다. 수강생 "수정"은 "보기"가 있어야 하므로 둘을 함께 바꾼다 (21번) */
export const togglePermission = (
  permissions: AdminPermission[],
  permission: AdminPermission,
  checked: boolean,
): AdminPermission[] => {
  if (checked) {
    const added = [...permissions, permission];
    const needsView = permission === 'STUDENTS_EDIT' && !permissions.includes('STUDENTS_VIEW');
    return needsView ? [...added, 'STUDENTS_VIEW'] : added;
  }
  return permissions.filter(
    (item) => item !== permission && !(permission === 'STUDENTS_VIEW' && item === 'STUDENTS_EDIT'),
  );
};

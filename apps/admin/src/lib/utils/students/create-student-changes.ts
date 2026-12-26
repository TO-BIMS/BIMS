import type {
  AdminStudentDetail,
  StudentInfoFormValues,
  UpdateStudentRequest,
} from '@/lib/schema/students';

/** 정보 수정에서 바뀐 값만 고른다. 입력 중인 값도 저장될 모양(공백·대문자·하이픈 정리)으로 비교한다 */
export const createStudentChanges = (
  student: AdminStudentDetail,
  values: StudentInfoFormValues,
): UpdateStudentRequest => {
  const name = values.name.trim();
  const email = values.email.trim().toLowerCase();
  const phone = values.phone.trim().replaceAll('-', '') || null;

  return {
    ...(name !== student.name && { name }),
    ...(email !== student.email && { email }),
    ...(phone !== student.phone && { phone }),
  };
};

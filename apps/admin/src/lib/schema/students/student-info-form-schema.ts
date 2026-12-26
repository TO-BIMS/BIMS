import { emailInput, personNameInput, phoneInput } from '@repo/db/schemas';
import { z } from 'zod';

/** 정보 수정 모달(ADM-10). 전화번호는 비울 수 있다. 바뀐 값만 `UpdateStudentRequest`로 보낸다 */
export const studentInfoFormSchema = z.object({
  name: personNameInput,
  email: emailInput,
  // z.union은 폼에 영어 오류 문구가 나와서 쓰지 않는다
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || phoneInput.safeParse(value).success, {
      error: '휴대폰 번호 형식이 올바르지 않습니다.',
    }),
});

export type StudentInfoFormValues = z.infer<typeof studentInfoFormSchema>;

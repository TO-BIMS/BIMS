import { z } from 'zod';

import { setAdminPasswordRequestSchema } from './set-admin-password-request-schema';

/** ADM-21 비밀번호 변경 폼. newPasswordConfirm은 이 폼에만 있고 서버로 보내지 않는다 */
export const adminPasswordFormSchema = setAdminPasswordRequestSchema
  .extend({ newPasswordConfirm: z.string() })
  .refine((values) => values.newPassword === values.newPasswordConfirm, {
    path: ['newPasswordConfirm'],
    message: '비밀번호가 일치하지 않습니다.',
    // 다른 칸에 오류가 있어도 불일치를 같이 보여 준다
    when: () => true,
  });

export type AdminPasswordFormValues = z.infer<typeof adminPasswordFormSchema>;

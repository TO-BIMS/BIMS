import { loginFormSchema } from '@/lib/schema/auth';

/** WEB-14 탈퇴 폼. 비밀번호를 비웠을 때 로그인 폼과 같은 문구를 보여 준다 */
export const withdrawFormSchema = loginFormSchema.pick({ password: true });

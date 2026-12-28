import 'server-only';

import { apiErrors } from '@repo/api';
import { checkEmailCode } from '@repo/db';
import type { EmailCodePurpose } from '@repo/db/constants';

/** 인증번호가 맞지 않으면 400 fields.emailCode. 맞으면 번호가 지워지므로 저장 직전에 부른다 (13번) */
export const assertEmailCode = async (purpose: EmailCodePurpose, email: string, code?: string) => {
  const message = await checkEmailCode(purpose, email, code);
  if (message) throw apiErrors.validation({ emailCode: message });
};

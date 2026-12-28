import { z } from 'zod';

import { EMAIL_CODE_FORMAT_MESSAGE } from '../../constants/email-code';

/** 이메일로 받은 인증번호 숫자 6자리 (13번) */
export const emailCodeInput = z
  .string(EMAIL_CODE_FORMAT_MESSAGE)
  .regex(/^\d{6}$/, EMAIL_CODE_FORMAT_MESSAGE);

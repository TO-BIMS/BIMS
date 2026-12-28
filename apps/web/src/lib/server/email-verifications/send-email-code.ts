import 'server-only';

import { randomInt } from 'node:crypto';

import { ApiError } from '@repo/api';
import { saveEmailCode } from '@repo/db';
import type { EmailCodePurpose } from '@repo/db/constants';

import { notify } from '@/lib/email';
import { checkRateLimit } from '@/lib/public-form';

/** 메일을 보내지 않는 환경(로컬·Preview·Staging)의 번호 */
const NO_MAIL_CODE = '000000';

/** 인증번호를 메일로 보내고 저장한다 (13번). 메일이 나간 뒤에 저장해, 실패하면 먼저 받은 번호가 남는다 */
export const sendEmailCode = async (purpose: EmailCodePurpose, email: string) => {
  // 여러 IP에서 한 사람에게 메일을 계속 보내지 못하게 받는 이메일로도 센다
  await checkRateLimit(`EMAIL_CODE:${email}`);
  // 1부터 뽑아 운영에서 000000이 나오지 않게 한다
  const code = String(randomInt(1, 1_000_000)).padStart(6, '0');
  const result = await notify.emailCode({ to: email, code });
  if (result === 'SKIPPED_DAILY_LIMIT') {
    throw new ApiError(
      429,
      'EMAIL_DAILY_LIMIT',
      '오늘 발송 한도를 넘었습니다. 내일 다시 시도해 주세요.',
    );
  }
  if (result === 'FAILED') {
    throw new ApiError(
      502,
      'EMAIL_FAILED',
      '메일 발송에 실패했습니다. 잠시 후 다시 시도해 주세요.',
    );
  }
  // SPEC: 13 PM 결정(2026-12-28) SKIPPED_NO_KEY는 운영이 아니고 메일 키가 없을 때만 나온다
  await saveEmailCode(purpose, email, result === 'SKIPPED_NO_KEY' ? NO_MAIL_CODE : code);
};

import { createHmac } from 'node:crypto';

import {
  EMAIL_CODE_FORMAT_MESSAGE,
  EMAIL_CODE_MAX_ATTEMPTS,
  EMAIL_CODE_TTL_MS,
  type EmailCodePurpose,
} from '../../constants/email-code';
import { EmailVerification } from '../../models/email-verifications';

const keyOf = (purpose: EmailCodePurpose, email: string) => `${purpose}:${email}`;

const hashCode = (code: string) =>
  createHmac('sha256', process.env.BETTER_AUTH_SECRET!).update(code).digest('hex');

/** 새 번호로 덮어쓰고 시도 수를 0으로 되돌린다 (13번) */
export const saveEmailCode = async (purpose: EmailCodePurpose, email: string, code: string) => {
  const expiresAt = new Date(Date.now() + EMAIL_CODE_TTL_MS);
  await EmailVerification.updateOne(
    { key: keyOf(purpose, email) },
    { $set: { codeHash: hashCode(code), attempts: 0, expiresAt } },
    { upsert: true },
  );
};

/**
 * 인증번호를 확인하고 맞으면 지운다. 통과하면 null, 아니면 `fields.emailCode` 문구를 돌려준다 (13번).
 * 맞은 번호는 다시 쓸 수 없으므로 다른 검사를 모두 통과한 뒤 저장 직전에 부른다.
 */
export const checkEmailCode = async (purpose: EmailCodePurpose, email: string, code?: string) => {
  if (!code) return EMAIL_CODE_FORMAT_MESSAGE;
  // 동시에 여러 번 시도해도 5번을 넘지 못하게, 찾으면서 센다
  const found = await EmailVerification.findOneAndUpdate(
    {
      key: keyOf(purpose, email),
      expiresAt: { $gt: new Date() },
      attempts: { $lt: EMAIL_CODE_MAX_ATTEMPTS },
    },
    { $inc: { attempts: 1 } },
  ).lean();
  if (!found) return '인증번호를 다시 받아 주세요.';
  // 번호가 맞을 때만 지워진다. 같은 번호를 동시에 보내도 한 번만 통과한다
  const { deletedCount } = await EmailVerification.deleteOne({
    _id: found._id,
    codeHash: hashCode(code),
  });
  return deletedCount === 1 ? null : '인증번호가 올바르지 않습니다.';
};

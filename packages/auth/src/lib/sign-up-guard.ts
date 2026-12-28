import { checkEmailCode, connectDB, getMongoDb } from '@repo/db';
import { LEGAL_VERSIONS, NICKNAME_COLLATION, NICKNAME_TAKEN_MESSAGE } from '@repo/db/constants';
import { signUpRequestSchema, type SignUpRequest } from '@repo/db/schemas';
import { zodErrorToFields } from '@repo/utils';
import { APIError } from 'better-auth/api';
import { ObjectId } from 'mongodb';

const SIGN_UP_CONSENT_KINDS = ['TERMS', 'PRIVACY', 'AGE_14'] as const;

const validationError = (fields: Record<string, string>) =>
  new APIError('BAD_REQUEST', {
    code: 'VALIDATION_ERROR',
    message: '입력값을 확인해 주세요.',
    fields,
  });

// 02번 "회원 (web, Better Auth 경로)": hook 에러는 Better Auth 형식 { code, message, fields? }
export const checkSignUpRequest = async (body: unknown): Promise<SignUpRequest> => {
  const parsed = signUpRequestSchema.safeParse(body);
  if (!parsed.success) throw validationError(zodErrorToFields(parsed.error.issues));
  const taken = await getMongoDb()
    .collection('user')
    .findOne({ name: parsed.data.name }, { collation: NICKNAME_COLLATION, projection: { _id: 1 } });
  if (taken) {
    throw new APIError('CONFLICT', { code: 'NICKNAME_TAKEN', message: NICKNAME_TAKEN_MESSAGE });
  }
  await connectDB();
  const codeError = await checkEmailCode('SIGN_UP', parsed.data.email, parsed.data.emailCode);
  if (codeError) throw validationError({ emailCode: codeError });
  return parsed.data;
};

// 16번: 요청으로 버전을 받지 않고 LEGAL_VERSIONS로 만든다.
// Mongo 어댑터는 json 필드를 문자열로 저장해서, 시드와 같은 배열 모양으로 직접 쓴다.
export const saveSignUpConsents = async (userId: string, now = new Date()) => {
  const consents = SIGN_UP_CONSENT_KINDS.map((kind) => ({
    kind,
    version: LEGAL_VERSIONS[kind],
    agreedAt: now,
  }));
  await getMongoDb()
    .collection('user')
    .updateOne({ _id: new ObjectId(userId) }, { $set: { consents } });
};

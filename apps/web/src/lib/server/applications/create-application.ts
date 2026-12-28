import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { Application, Cohort, connectDB } from '@repo/db';
import { LEGAL_VERSIONS } from '@repo/db/constants';
import { getRecruitState } from '@repo/utils';

import { notify } from '@/lib/email';
import type { CreateApplicationRequest } from '@/lib/schema/applications';
import { assertEmailCode } from '@/lib/server/email-verifications';
import { commitUpload, deleteObject, getObjectInfo } from '@/lib/storage';

import { findApplyCohort, type ApplyCohort } from './apply-form';

const alreadyApplied = () => new ApiError(409, 'ALREADY_APPLIED', '이미 이 기수에 지원하셨습니다.');

/** 모집 옵션: REQUIRED면 필수, OFF면 보내면 400 (05번 처리 순서 3) */
const checkOptions = ({ options }: ApplyCohort, input: CreateApplicationRequest) => {
  const fields: Record<string, string> = {};
  if (options.portfolio === 'REQUIRED' && !input.portfolioKey) {
    fields.portfolioKey = '포트폴리오 파일을 첨부해 주세요.';
  }
  if (options.portfolio === 'OFF' && input.portfolioKey) {
    fields.portfolioKey = '이 기수는 포트폴리오를 받지 않습니다.';
  }
  if (options.essay === 'REQUIRED' && !input.essay) {
    fields.essay = '자기소개서를 입력해 주세요.';
  }
  if (options.essay === 'OFF' && input.essay) {
    fields.essay = '이 기수는 자기소개서를 받지 않습니다.';
  }
  if (Object.keys(fields).length > 0) throw apiErrors.validation(fields);
};

/** temp → applications/로 옮기고 실제 크기·형식을 읽는다. 파일 이름은 서버가 만든다(05번, 2026-12-17) */
const savePortfolio = async (tempKey: string, name: string) => {
  const key = await commitUpload(tempKey, 'PORTFOLIO');
  const { size, mime } = await getObjectInfo(key);
  return { key, fileName: `포트폴리오_${name}.${key.split('.').pop()}`, size, mime };
};

/** 신청 저장 (05번 처리 순서 2~8). 횟수 제한·honeypot은 route의 publicFormGuard */
export const createApplication = async (input: CreateApplicationRequest) => {
  const { cohort, course } = await findApplyCohort(input.cohortId);
  const now = new Date();
  if (getRecruitState(cohort, now) !== 'OPEN') {
    throw new ApiError(409, 'RECRUIT_CLOSED', '모집 기간이 아닙니다.');
  }
  checkOptions(cohort, input);
  if (await Application.exists({ cohortId: cohort._id, email: input.email })) {
    throw alreadyApplied();
  }
  await assertEmailCode('APPLICATION', input.email, input.emailCode);

  const portfolio = input.portfolioKey
    ? await savePortfolio(input.portfolioKey, input.name)
    : undefined;
  const mongoose = await connectDB();
  try {
    await mongoose.connection.transaction(async (session) => {
      await Application.create(
        [
          {
            cohortId: cohort._id,
            name: input.name,
            email: input.email,
            portfolio,
            essay: input.essay,
            consent: { kind: 'APPLICATION', version: LEGAL_VERSIONS.APPLICATION, agreedAt: now },
          },
        ],
        { session },
      );
      // 첫 신청부터 모집 옵션을 바꿀 수 없다 (04번 OPTIONS_LOCKED)
      await Cohort.updateOne(
        { _id: cohort._id, optionsLockedAt: null },
        { $set: { optionsLockedAt: now } },
        { session },
      );
    });
  } catch (error) {
    // 저장이 실패하면 옮긴 파일을 지운다 (05번, 2026-12-17)
    if (portfolio) await deleteObject(portfolio.key);
    // 같은 이메일로 동시에 신청해 unique 인덱스에 걸렸다
    if ((error as { code?: number }).code === 11000) throw alreadyApplied();
    throw error;
  }

  // 메일이 실패해도 신청은 그대로 201이다 (05번, 2026-12-17)
  await notify.applicationReceived({
    to: input.email,
    name: input.name,
    cohort: { courseCode: course.code, number: cohort.number },
  });
};

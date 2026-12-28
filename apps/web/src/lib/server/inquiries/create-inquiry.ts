import 'server-only';

import { apiErrors } from '@repo/api';
import { connectDB, Course, Inquiry } from '@repo/db';
import { LEGAL_VERSIONS } from '@repo/db/constants';

import type { CreateInquiryRequest } from '@/lib/schema/inquiries';
import { assertEmailCode } from '@/lib/server/email-verifications';

/** 문의 접수 (11번). 접수는 statusHistory에 넣지 않는다(접수 시각은 createdAt) */
export const createInquiry = async (input: CreateInquiryRequest) => {
  await connectDB();
  // SPEC: 11 PM 결정(2026-12-17) 비공개 과정도 있는 과정이므로 통과한다
  if (input.courseId && !(await Course.exists({ _id: input.courseId }))) {
    throw apiErrors.validation({ courseId: '존재하지 않는 과정입니다.' });
  }
  await assertEmailCode('INQUIRY', input.email, input.emailCode);
  await Inquiry.create({
    name: input.name,
    email: input.email,
    type: input.type,
    courseId: input.courseId ?? undefined,
    content: input.content,
    consent: { kind: 'INQUIRY', version: LEGAL_VERSIONS.INQUIRY, agreedAt: new Date() },
  });
};

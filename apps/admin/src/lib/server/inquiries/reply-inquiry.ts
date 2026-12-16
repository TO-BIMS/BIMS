import 'server-only';

import { ApiError } from '@repo/api';
import { Inquiry } from '@repo/db';

import { notify } from '@/lib/email';

import { findInquiry, toDetail, type InquiryRecord } from './inquiries';

const alreadyReplied = () => new ApiError(409, 'ALREADY_REPLIED', '이미 답변한 문의입니다.');

/**
 * 답변 보내기 (11번). 메일이 나간 뒤에만 답변을 저장하고 ANSWERED로 바꾼다.
 * 발송 한도 초과·실패면 아무것도 저장하지 않는다. 키가 없는 환경(SKIPPED_NO_KEY)은 저장한다.
 */
export const replyInquiry = async (id: string, body: string, adminId: string) => {
  const doc = await findInquiry(id);
  if (doc.reply) throw alreadyReplied();

  const email = await notify.inquiryReply({
    to: doc.email,
    name: doc.name,
    inquiryType: doc.type,
    inquiryContent: doc.content,
    answer: body,
  });
  if (email === 'SKIPPED_DAILY_LIMIT') {
    throw new ApiError(
      429,
      'EMAIL_DAILY_LIMIT',
      '오늘 발송 한도를 넘었습니다. 내일 다시 시도해 주세요.',
    );
  }
  if (email === 'FAILED') {
    throw new ApiError(
      502,
      'EMAIL_FAILED',
      '메일 발송에 실패했습니다. 잠시 후 다시 시도해 주세요.',
    );
  }

  const now = new Date();
  // SPEC: 11 PM 결정(2026-12-17) 답변으로 ANSWERED가 되면 보낸 관리자로 상태 이력을 남긴다
  const history =
    doc.status === 'ANSWERED'
      ? {}
      : { $push: { statusHistory: { from: doc.status, to: 'ANSWERED', by: adminId, at: now } } };
  // SPEC: 11 PM 결정(2026-12-17) 잠금 필드 없이, reply가 없을 때만 저장한다(동시에 보내면 메일 2통 가능)
  const updated = await Inquiry.findOneAndUpdate(
    { _id: id, reply: { $exists: false } },
    { $set: { reply: { body, sentBy: adminId, sentAt: now }, status: 'ANSWERED' }, ...history },
    { new: true },
  ).lean<InquiryRecord>();
  if (!updated) throw alreadyReplied();
  return { inquiry: await toDetail(updated), email };
};

import type { InquiryType } from '@repo/db/constants';

import { sendEmail } from './send-email';
import { acceptanceCanceledEmail } from './templates/acceptance-canceled-email';
import { acceptedEmail } from './templates/accepted-email';
import { applicationReceivedEmail, type CohortRef } from './templates/application-received-email';
import { emailCodeEmail } from './templates/email-code-email';
import { inquiryReplyEmail } from './templates/inquiry-reply-email';
import { rejectedEmail } from './templates/rejected-email';
import { toKstDate } from './to-kst-date';

type ApplicantInput = { to: string; name: string; cohort: CohortRef };
type AcceptedInput = ApplicantInput & { inviteUrl: string; expiresAt: Date };
type InquiryReplyInput = {
  to: string;
  name: string;
  inquiryType: InquiryType;
  inquiryContent: string;
  answer: string;
};

// 13번 메일 6종. 결과는 EmailResult(SENT가 아니면 호출한 API가 관리자 화면에 경고)
export const notify = {
  applicationReceived: ({ to, ...input }: ApplicantInput) =>
    sendEmail({ kind: 'applicationReceived', to, ...applicationReceivedEmail(input) }),

  accepted: ({ to, name, cohort, inviteUrl, expiresAt }: AcceptedInput) => {
    // 개발 모드 전용: 메일함을 열지 않고 초대 링크를 확인하기 위한 로그(13번, 합격 메일만).
    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.info(`[notify] accepted → ${to} / ${inviteUrl}`);
    }
    const email = acceptedEmail({ name, cohort, inviteUrl, expiresAt: toKstDate(expiresAt) });
    return sendEmail({ kind: 'accepted', to, ...email });
  },

  rejected: ({ to, ...input }: ApplicantInput) =>
    sendEmail({ kind: 'rejected', to, ...rejectedEmail(input) }),

  acceptanceCanceled: ({ to, ...input }: ApplicantInput) =>
    sendEmail({ kind: 'acceptanceCanceled', to, ...acceptanceCanceledEmail(input) }),

  inquiryReply: ({ to, ...input }: InquiryReplyInput) =>
    sendEmail({ kind: 'inquiryReply', to, ...inquiryReplyEmail(input) }),

  emailCode: ({ to, code }: { to: string; code: string }) =>
    sendEmail({ kind: 'emailCode', to, ...emailCodeEmail(code) }),
};

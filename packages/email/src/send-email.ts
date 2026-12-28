import { render, toPlainText } from '@react-email/components';
import { EMAIL_DAILY_LIMIT } from '@repo/db/constants';
import type { EmailResult } from '@repo/db/schemas';
import * as Sentry from '@sentry/nextjs';
import type { ReactElement } from 'react';
import { Resend } from 'resend';

import { countEmailToday, reserveEmailCodeToday } from './count-email-today';

type EmailKind =
  | 'applicationReceived'
  | 'accepted'
  | 'rejected'
  | 'acceptanceCanceled'
  | 'inquiryReply'
  | 'emailCode';

type SendEmailInput = { kind: EmailKind; to: string; subject: string; body: ReactElement };

// 13번: Sentry에는 메일 종류와 에러 이름만 보낸다(받는 주소·이름 같은 개인정보 금지)
const reportFailure = (kind: EmailKind, errorName: string) => {
  Sentry.captureMessage('Email send failed', {
    level: 'error',
    tags: { emailKind: kind, emailError: errorName },
  });
};

export const sendEmail = async ({
  kind,
  to,
  subject,
  body,
}: SendEmailInput): Promise<EmailResult> => {
  const apiKey = process.env.RESEND_API_KEY;
  // 키가 없으면 세지 않는다
  if (!apiKey) {
    // Preview·Staging, 키 없는 로컬
    if (process.env.VERCEL_ENV !== 'production') return 'SKIPPED_NO_KEY';
    // SPEC: 13 운영에서 키가 없으면 설정 실수이므로 발송 실패로 처리하고 보고한다 (2026-12-21 PM 결정)
    reportFailure(kind, 'missing_api_key');
    return 'FAILED';
  }

  try {
    // 실패한 발송도 1통으로 센다
    const canSend =
      kind === 'emailCode'
        ? await reserveEmailCodeToday()
        : (await countEmailToday()) <= EMAIL_DAILY_LIMIT;
    if (!canSend) return 'SKIPPED_DAILY_LIMIT';

    const html = await render(body);
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.EMAIL_FROM ?? '',
      to,
      subject,
      html,
      text: toPlainText(html),
    });
    if (!error) return 'SENT';
    reportFailure(kind, error.name);
  } catch (error) {
    reportFailure(kind, error instanceof Error ? error.name : 'UnknownError');
  }
  return 'FAILED';
};

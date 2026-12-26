'use client';

import type { EmailResult } from '@repo/db/schemas';
import { Notice } from '@repo/ui';

const NO_KEY_MESSAGE = '이 환경에서는 메일을 보내지 않습니다.';

const INVITE_LIMIT_MESSAGE =
  '오늘 발송 한도를 넘어 초대 메일을 보내지 못했습니다. 내일 초대 메일을 재발송해 주세요.';
const DECIDED_MESSAGES = {
  FAILED: '처리는 완료됐지만 메일 발송에 실패했습니다.',
  SKIPPED_DAILY_LIMIT: '처리는 완료됐지만 오늘 발송 한도를 넘어 메일을 보내지 못했습니다.',
  SKIPPED_NO_KEY: NO_KEY_MESSAGE,
};

const MESSAGES = {
  accept: {
    FAILED: '승인은 완료됐지만 초대 메일 전송에 실패했습니다. 초대 메일을 재발송해 주세요.',
    SKIPPED_DAILY_LIMIT: INVITE_LIMIT_MESSAGE,
    SKIPPED_NO_KEY: NO_KEY_MESSAGE,
  },
  resend: {
    FAILED: '초대 메일 전송에 실패했습니다. 다시 시도해 주세요.',
    SKIPPED_DAILY_LIMIT: INVITE_LIMIT_MESSAGE,
    SKIPPED_NO_KEY: NO_KEY_MESSAGE,
  },
  reject: DECIDED_MESSAGES,
  cancel: DECIDED_MESSAGES,
};

type EmailResultNoticeProps = {
  type: keyof typeof MESSAGES;
  email: EmailResult;
};

/** 처리는 끝났지만 메일이 가지 않았을 때의 경고 (브리프 "메일 미발송 경고") */
export const EmailResultNotice = ({ type, email }: EmailResultNoticeProps) => {
  if (email === 'SENT') return null;
  return (
    <div role="status">
      <Notice tone="warning" title={MESSAGES[type][email]} />
    </div>
  );
};

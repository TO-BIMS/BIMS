'use client';

import type { EmailResult } from '@repo/db/schemas';
import { buttonVariants, Notice } from '@repo/ui';
import Link from 'next/link';

import { useAdminMe } from '@/hooks/admin-users';

const NO_KEY_MESSAGE = '이 환경에서는 메일을 보내지 않습니다.';

const MESSAGES = {
  accept: {
    FAILED:
      '승인은 완료됐지만 초대 메일 전송에 실패했습니다. 수강생 상세에서 초대 코드를 재발송해 주세요.',
    SKIPPED_DAILY_LIMIT:
      '오늘 발송 한도를 넘어 초대 메일을 보내지 못했습니다. 내일 초대 코드를 재발송해 주세요.',
    SKIPPED_NO_KEY: NO_KEY_MESSAGE,
  },
  reject: {
    FAILED: '처리는 완료됐지만 메일 발송에 실패했습니다.',
    SKIPPED_DAILY_LIMIT: '처리는 완료됐지만 오늘 발송 한도를 넘어 메일을 보내지 못했습니다.',
    SKIPPED_NO_KEY: NO_KEY_MESSAGE,
  },
};

type EmailResultNoticeProps = {
  type: 'accept' | 'reject';
  email: EmailResult;
  /** 승인으로 등록된 수강생 */
  studentId?: string;
};

/** 처리는 끝났지만 메일이 가지 않았을 때의 경고 (브리프 "메일 미발송 경고") */
export const EmailResultNotice = ({ type, email, studentId }: EmailResultNoticeProps) => {
  const { data: me } = useAdminMe();
  if (email === 'SENT') return null;
  const canMove = email === 'FAILED' && me?.permissions.includes('STUDENTS_VIEW');

  return (
    <div role="status" className="flex items-center gap-12">
      <Notice tone="warning" title={MESSAGES[type][email]} className="flex-1" />
      {studentId && canMove && (
        <Link href={`/students/${studentId}`} className={buttonVariants({ variant: 'secondary' })}>
          수강생 상세로 이동
        </Link>
      )}
    </div>
  );
};

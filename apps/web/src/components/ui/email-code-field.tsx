'use client';

import { Button, cn, TextField } from '@repo/ui';
import { getRemainingMinutes } from '@repo/utils';
import { useState } from 'react';
import type { Control, FieldPath, FieldValues } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { useSendEmailCode } from '@/hooks/email-verifications';
import { useRetryAfter } from '@/hooks/form';
import type { EmailVerificationRequest } from '@/lib/schema/email-verifications';

type EmailCodeFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  /** 보낼 요청. 이메일이 올바르지 않으면 폼이 이메일 칸에 오류를 보여 주고 null을 돌려준다 */
  getRequest: () => Promise<EmailVerificationRequest | null>;
  onSendError?: (error: Error) => void;
  description?: string;
};

/** 인증번호 입력칸과 "인증번호 받기" 버튼 (13번 "이메일 인증번호"). 번호 확인은 폼을 제출할 때 서버가 한다 */
export const EmailCodeField = <T extends FieldValues>({
  control,
  name,
  getRequest,
  onSendError,
  description,
}: EmailCodeFieldProps<T>) => {
  const sendCode = useSendEmailCode();
  const { remainingSec, startRetryAfter } = useRetryAfter();
  // 다시 받기가 실패해도 먼저 받은 번호를 쓸 수 있어 버튼 문구를 되돌리지 않는다
  const [isSent, setIsSent] = useState(false);

  const handleSend = async () => {
    const request = await getRequest();
    if (!request) return;
    sendCode.mutate(request, {
      onSuccess: () => setIsSent(true),
      onError: (error) => {
        if (error instanceof ApiError) startRetryAfter(error.retryAfterSec ?? 0);
        onSendError?.(error);
      },
    });
  };

  const error = sendCode.error instanceof ApiError ? sendCode.error : null;
  // 기다릴 시간이 끝나면 요청 제한 문구를 지운다
  const isWaitOver = Boolean(error?.retryAfterSec) && remainingSec === 0;

  const getStatusText = () => {
    if (sendCode.isSuccess) return '인증번호를 보냈습니다. 10분 안에 입력해 주세요.';
    if (!error || isWaitOver) return null;
    if (remainingSec === 0) return error.message;
    return `${error.message} 약 ${getRemainingMinutes(remainingSec)}분 후 다시 시도할 수 있습니다`;
  };
  const statusText = getStatusText();

  return (
    <div>
      <div className="flex items-start gap-8">
        <div className="min-w-0 flex-1">
          <TextField
            control={control}
            name={name}
            label="인증번호"
            required
            // 휴대폰에서 숫자 키패드가 나온다
            type="tel"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="숫자 6자리"
            description={description}
          />
        </div>
        {/* 라벨 줄(23px)과 간격(8px)만큼 내려 입력칸과 높이를 맞춘다 */}
        <Button
          variant="outline"
          className="mt-31 h-50 shrink-0 whitespace-nowrap"
          disabled={sendCode.isPending || remainingSec > 0}
          onClick={handleSend}
        >
          {isSent ? '다시 받기' : '인증번호 받기'}
        </Button>
      </div>
      <div role="status">
        {statusText && (
          <p
            className={cn(
              'mt-8 text-13 leading-[18px] break-keep text-text-secondary',
              error && 'font-semibold text-status-error-fg',
            )}
          >
            {statusText}
          </p>
        )}
      </div>
    </div>
  );
};

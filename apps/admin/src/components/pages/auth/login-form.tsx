'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Logo, Notice, TextField } from '@repo/ui';
import { getRemainingMinutes } from '@repo/utils';
import { useForm } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { useSignIn } from '@/hooks/auth';
import { useRetryAfter } from '@/hooks/form';
import { loginFormSchema, type SignInRequest } from '@/lib/schema/auth';
import { getLoginErrorMessage } from '@/lib/utils/auth';

/** ADM-01 관리자 로그인 */
export const LoginForm = () => {
  const signIn = useSignIn();
  const { remainingSec, startRetryAfter } = useRetryAfter();
  const { control, handleSubmit } = useForm<SignInRequest>({
    resolver: zodResolver(loginFormSchema),
    mode: 'onBlur',
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = (values: SignInRequest) =>
    signIn.mutate(values, {
      // 로그인 전에 받은 캐시가 남지 않게 페이지를 새로 연다
      onSuccess: () => window.location.assign('/'),
      onError: (error) => {
        if (error instanceof ApiError) startRetryAfter(error.retryAfterSec ?? 0);
      },
    });

  const error = signIn.error;
  const isRateLimited = error instanceof ApiError && error.code === 'RATE_LIMITED';
  const isBlocked = remainingSec > 0;

  // FE 가이드 3.4.1: 3회 실패 차단은 서버 문구를 그대로 쓰고 분만 줄인다. 시간이 다 되면 지운다
  let rateLimitMessage = '';
  if (isRateLimited && isBlocked) {
    rateLimitMessage = error.message.replace(/\d+분/, `${getRemainingMinutes(remainingSec)}분`);
  } else if (isRateLimited && !error.retryAfterSec) {
    rateLimitMessage = getLoginErrorMessage(error);
  }

  return (
    <section className="w-548 rounded-[20px] bg-bg-surface px-44 py-48">
      <div className="flex justify-center">
        <Logo brand="bims" />
      </div>
      <h1 className="mt-24 text-center font-ibm-plex text-24 leading-[36px] font-bold text-text-primary">
        관리자 로그인
      </h1>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-20 flex flex-col gap-20">
        {error && !isRateLimited && <Notice tone="error" title={getLoginErrorMessage(error)} />}
        <TextField
          control={control}
          name="email"
          label="이메일"
          type="email"
          required
          placeholder="이메일을 입력하세요"
          autoComplete="email"
        />
        <TextField
          control={control}
          name="password"
          label="비밀번호"
          type="password"
          required
          placeholder="비밀번호를 입력하세요"
          autoComplete="current-password"
        />
        <div className="flex flex-col">
          <Button type="submit" size="xl" disabled={signIn.isPending || isBlocked}>
            {signIn.isPending ? '로그인 중…' : '로그인'}
          </Button>
          <div role="status">
            {rateLimitMessage && (
              <Notice tone="warning" title={rateLimitMessage} className="mt-12" />
            )}
          </div>
        </div>
      </form>
      <p className="mt-20 text-center text-13 leading-[20px] text-text-secondary">
        관리자 계정은 super_admin만 만들 수 있습니다.
      </p>
    </section>
  );
};

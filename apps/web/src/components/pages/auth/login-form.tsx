'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useForm } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { CheckboxField, TextField } from '@/components/ui/form';
import { useSignIn } from '@/hooks/auth';
import { loginFormSchema, type LoginFormInput, type LoginFormValues } from '@/lib/schema/auth';
import { getAuthErrorMessage } from '@/lib/utils/auth';

import { AuthCard } from './auth-card';

/** returnTo는 page가 허용 목록으로 검사한 값이다(03번) */
export const LoginForm = ({ returnTo }: { returnTo: string }) => {
  const signIn = useSignIn();
  const { control, handleSubmit } = useForm<LoginFormInput, unknown, LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    mode: 'onBlur',
    // 02번: 로그인 유지는 기본 해제(rememberMe: false → 브라우저를 닫으면 로그아웃)
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  const onSubmit = (values: LoginFormValues) =>
    // 비로그인 때 받은 캐시가 남지 않게 페이지를 새로 연다. qr 주소로도 같은 방식으로 돌아간다
    signIn.mutate(values, { onSuccess: () => window.location.assign(returnTo) });

  const isRateLimited = signIn.error instanceof ApiError && signIn.error.code === 'RATE_LIMITED';
  const errorMessage = signIn.error ? getAuthErrorMessage(signIn.error) : null;
  const signUpHref =
    returnTo === '/' ? '/signup' : `/signup?returnTo=${encodeURIComponent(returnTo)}`;

  return (
    <AuthCard title="로그인" description="커뮤니티에 글을 쓰고 기수를 연동하려면 로그인해 주세요.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-20">
        {errorMessage && !isRateLimited && (
          <p
            role="alert"
            className="rounded-[10px] border-1 border-red-200 bg-red-50 px-16 py-12 text-14 leading-[20px] font-bold text-red-600"
          >
            {errorMessage}
          </p>
        )}
        <TextField
          control={control}
          name="email"
          label="이메일"
          type="email"
          required
          placeholder="example@example.com"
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
        <CheckboxField control={control} name="rememberMe" label="로그인 유지" />
        <div className="flex flex-col gap-8">
          <button
            type="submit"
            disabled={signIn.isPending}
            className="h-48 rounded-[10px] bg-action-primary text-15 font-bold text-white hover:bg-action-primary-hover disabled:opacity-50"
          >
            {signIn.isPending ? '로그인 중…' : '로그인'}
          </button>
          {/* FE 가이드 3.4.1: 회원은 제한이 최대 10초라 1줄만 보이고 버튼은 막지 않는다 */}
          <p role="status" className="text-center text-14 leading-[20px] text-red-600">
            {isRateLimited ? errorMessage : ''}
          </p>
        </div>
      </form>
      <p className="mt-16 text-center text-14 leading-[20px] text-text-secondary">
        아직 회원이 아니신가요?{' '}
        <Link href={signUpHref} className="font-bold text-text-link">
          회원가입
        </Link>
      </p>
    </AuthCard>
  );
};

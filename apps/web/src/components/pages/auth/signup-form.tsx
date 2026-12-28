'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, CheckboxField, Notice, TextField } from '@repo/ui';
import Link from 'next/link';
import { useForm, useWatch, type FieldPath } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { EmailCodeField } from '@/components/ui';
import { SIGN_UP_CONSENTS } from '@/content/legal';
import { useSignUp } from '@/hooks/auth';
import { MEMBER_PASSWORD_HINT } from '@/lib/constants';
import { signUpFormSchema, type SignUpFormInput, type SignUpFormValues } from '@/lib/schema/auth';
import { getAuthErrorMessage } from '@/lib/utils/auth';

import { AuthCard } from './auth-card';

// 입력칸 아래에 보여 줄 서버 오류. 나머지는 버튼 위(429는 버튼 아래)에 보여 준다
const FIELD_ERROR_CODES: Record<string, FieldPath<SignUpFormInput>> = {
  NICKNAME_TAKEN: 'name',
  PASSWORD_TOO_LONG: 'password',
};

/** returnTo는 page가 허용 목록으로 검사한 값이다(03번) */
export const SignupForm = ({ returnTo }: { returnTo: string }) => {
  const signUp = useSignUp();
  const { clearErrors, control, getValues, handleSubmit, setError, trigger } = useForm<
    SignUpFormInput,
    unknown,
    SignUpFormValues
  >({
    resolver: zodResolver(signUpFormSchema),
    mode: 'onBlur',
    // 16번: 동의는 미리 체크하지 않는다
    defaultValues: {
      email: '',
      emailCode: '',
      password: '',
      passwordConfirm: '',
      name: '',
      agreeTerms: false,
      agreePrivacy: false,
      agreeAge14: false,
    },
  });
  const agreed = useWatch({ control, name: ['agreeTerms', 'agreePrivacy', 'agreeAge14'] });

  const showServerError = (error: Error) => {
    if (!(error instanceof ApiError)) return;
    if (error.code === 'VALIDATION_ERROR' && error.fields) {
      for (const [field, message] of Object.entries(error.fields)) {
        setError(field as FieldPath<SignUpFormInput>, { message });
      }
      return;
    }
    const field = FIELD_ERROR_CODES[error.code];
    if (field) setError(field, { message: getAuthErrorMessage(error) });
  };

  const getEmailCodeRequest = async () => {
    // 먼저 보인 인증번호 오류는 새로 받으면 맞지 않으므로 지운다
    clearErrors('emailCode');
    const isEmailValid = await trigger('email', { shouldFocus: true });
    return isEmailValid ? { purpose: 'SIGN_UP' as const, email: getValues('email') } : null;
  };

  const onSubmit = ({ passwordConfirm: _passwordConfirm, ...request }: SignUpFormValues) =>
    signUp.mutate(request, {
      // 가입하면 바로 로그인된다(02번). 비로그인 때 받은 캐시가 남지 않게 페이지를 새로 연다
      onSuccess: () => window.location.assign(returnTo),
      onError: showServerError,
    });

  const error = signUp.error;
  const errorCode = error instanceof ApiError ? error.code : null;
  const isRateLimited = errorCode === 'RATE_LIMITED';
  const isFieldError =
    errorCode === 'VALIDATION_ERROR' || (errorCode !== null && errorCode in FIELD_ERROR_CODES);
  const formErrorMessage = error && !isFieldError ? getAuthErrorMessage(error) : null;
  const loginHref = returnTo === '/' ? '/login' : `/login?returnTo=${encodeURIComponent(returnTo)}`;

  return (
    <AuthCard
      title="회원가입"
      description="가입하면 커뮤니티에 글을 쓰고, 합격 후 수강을 확정할 수 있습니다."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-20">
        <TextField
          control={control}
          name="email"
          label="이메일 (아이디)"
          type="email"
          required
          placeholder="example@example.com"
          autoComplete="email"
        />
        <EmailCodeField control={control} name="emailCode" getRequest={getEmailCodeRequest} />
        <TextField
          control={control}
          name="password"
          label="비밀번호"
          type="password"
          required
          placeholder="비밀번호를 입력하세요"
          autoComplete="new-password"
          description={MEMBER_PASSWORD_HINT}
        />
        <TextField
          control={control}
          name="passwordConfirm"
          label="비밀번호 확인"
          type="password"
          required
          placeholder="비밀번호를 한 번 더 입력하세요"
          autoComplete="new-password"
        />
        <TextField
          control={control}
          name="name"
          label="닉네임"
          required
          placeholder="게시판에 보이는 이름"
          autoComplete="nickname"
          description="2~12자, 한글·영문·숫자만 쓸 수 있습니다"
        />
        <div className="flex flex-col gap-8">
          {SIGN_UP_CONSENTS.map((consent) => (
            <div
              key={consent.name}
              className="rounded-[10px] border-1 border-border-default px-16 py-14"
            >
              <CheckboxField
                control={control}
                name={consent.name}
                label={consent.label}
                required
                description={
                  <>
                    {consent.summary.length > 1 ? (
                      <ol className="list-inside list-decimal">
                        {consent.summary.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ol>
                    ) : (
                      <p>{consent.summary[0]}</p>
                    )}
                    {consent.href && (
                      // 16번: 새 탭으로 열어 작성 중인 입력이 사라지지 않게 한다
                      <a
                        href={consent.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-block font-bold text-text-link"
                      >
                        자세히 보기 ↗
                      </a>
                    )}
                  </>
                }
              />
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-8">
          {formErrorMessage && !isRateLimited && <Notice tone="error" title={formErrorMessage} />}
          <Button type="submit" size="xl" disabled={!agreed.every(Boolean) || signUp.isPending}>
            {signUp.isPending ? '가입하는 중…' : '가입하기'}
          </Button>
          {/* FE 가이드 3.4.1: 회원은 제한이 최대 10초라 1줄만 보이고 버튼은 막지 않는다 */}
          <p role="status" className="text-center text-14 leading-[20px] text-red-600">
            {isRateLimited ? formErrorMessage : ''}
          </p>
        </div>
      </form>
      <p className="mt-16 text-center text-14 leading-[20px] text-text-secondary">
        이미 회원이신가요?{' '}
        <Link href={loginHref} className="font-bold text-text-link">
          로그인
        </Link>
      </p>
    </AuthCard>
  );
};

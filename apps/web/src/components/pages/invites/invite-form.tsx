'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, CheckboxField, Notice, SelectField, TextField, type SelectOption } from '@repo/ui';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useTransition } from 'react';
import { useForm, useWatch, type FieldPath } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { ConsentSummary, EmailCodeField } from '@/components/ui';
import { getConsentDocument } from '@/content/legal';
import { useLinkInvite } from '@/hooks/invites';
import {
  linkInviteFormSchema,
  type LinkInviteFormInput,
  type LinkInviteFormValues,
} from '@/lib/schema/invites';

import { InviteCohortBox } from './invite-cohort-box';

const consent = getConsentDocument('LINK');

const GENDER_OPTIONS: SelectOption[] = [
  { value: 'MALE', label: '남' },
  { value: 'FEMALE', label: '여' },
];

// 화면을 연 뒤 로그인이나 코드 상태가 바뀐 오류. 페이지를 다시 읽어 알맞은 화면으로 바꾼다
const STALE_ERROR_CODES = [
  'UNAUTHENTICATED',
  'NOT_FOUND',
  'ALREADY_LINKED',
  'CODE_USED',
  'INVITE_EXPIRED',
  'INVITE_REVOKED',
];

type InviteFormProps = {
  code: string;
  cohortName: string;
  cohortBadge: string;
  nickname: string;
  needsEmailCode: boolean;
  onLinked: () => void;
};

/** WEB-15 로그인 후 입력 */
export const InviteForm = ({
  code,
  cohortName,
  cohortBadge,
  nickname,
  needsEmailCode,
  onLinked,
}: InviteFormProps) => {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();
  const topNoticeRef = useRef<HTMLDivElement>(null);
  // 버튼이 막히기 전에 연달아 눌러도 한 번만 보낸다
  const isSubmittedRef = useRef(false);
  const { clearErrors, control, handleSubmit, setError } = useForm<
    LinkInviteFormInput,
    unknown,
    LinkInviteFormValues
  >({
    resolver: zodResolver(linkInviteFormSchema(needsEmailCode)),
    mode: 'onBlur',
    // 16번: 동의는 미리 체크하지 않는다
    defaultValues: { phone: '', agreeLink: false },
  });
  const agreeLink = useWatch({ control, name: 'agreeLink' });
  const linkInvite = useLinkInvite(code);

  const error = linkInvite.error instanceof ApiError ? linkInvite.error : null;
  // 페이지를 다시 읽는 동안에는 숨긴다. 다시 읽어도 이 화면이면 이유를 알 수 있게 보여 준다
  const topError = error?.fields || isRefreshing ? null : error;

  // 제출 버튼은 아래에 있어 맨 위 안내가 안 보일 수 있다
  useEffect(() => {
    if (topError) topNoticeRef.current?.scrollIntoView({ block: 'center' });
  }, [topError]);

  const refreshIfStale = (error: Error) => {
    if (error instanceof ApiError && STALE_ERROR_CODES.includes(error.code)) {
      startRefresh(() => router.refresh());
    }
  };

  const getEmailCodeRequest = async () => {
    // 먼저 보인 인증번호 오류는 새로 받으면 맞지 않으므로 지운다
    clearErrors('emailCode');
    return { purpose: 'LINK' as const, inviteCode: code };
  };

  const showServerError = (submitError: Error) => {
    isSubmittedRef.current = false;
    if (!(submitError instanceof ApiError)) return;
    refreshIfStale(submitError);
    for (const [field, message] of Object.entries(submitError.fields ?? {})) {
      setError(field as FieldPath<LinkInviteFormInput>, { message }, { shouldFocus: true });
    }
  };

  const onSubmit = (values: LinkInviteFormValues) => {
    if (isSubmittedRef.current) return;
    isSubmittedRef.current = true;
    linkInvite.mutate(values, { onSuccess: onLinked, onError: showServerError });
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto flex max-w-690 flex-col gap-22 rounded-[20px] border-1 border-border-default bg-bg-surface p-24 md:px-44 md:py-48"
    >
      <div>
        <h1 className="font-ibm-plex text-24 leading-[34px] font-bold text-text-primary md:text-28 md:leading-[40px]">
          수강 확정
        </h1>
        <p className="mt-6 text-15 leading-[22px] break-keep text-text-body">
          <b>{nickname}</b> 계정으로 T/O Camp {cohortName} 수강을 확정합니다
        </p>
      </div>
      {topError && (
        <div ref={topNoticeRef}>
          <Notice tone="error" title={topError.message} />
        </div>
      )}
      <InviteCohortBox cohortName={cohortName} cohortBadge={cohortBadge} />
      {needsEmailCode && (
        <EmailCodeField
          control={control}
          name="emailCode"
          getRequest={getEmailCodeRequest}
          onSendError={refreshIfStale}
          description="수강신청 때 쓴 이메일로 인증번호를 보냅니다."
        />
      )}
      <TextField
        control={control}
        name="phone"
        label="전화번호"
        required
        type="tel"
        placeholder="010-0000-0000"
        autoComplete="tel-national"
      />
      <SelectField
        control={control}
        name="gender"
        label="성별"
        required
        placeholder="선택하세요"
        options={GENDER_OPTIONS}
      />
      <div className="overflow-hidden rounded-md border-1 border-border-default">
        <ConsentSummary document={consent} href="/legal/link" />
        <div className="px-20 py-16">
          <CheckboxField
            control={control}
            name="agreeLink"
            label="개인정보 수집·이용에 동의합니다(출결·학습 기록 포함)"
            required
          />
        </div>
      </div>
      <Notice
        tone="warning"
        title="수강 확정 후에는 전화번호와 성별을 화면에서 보거나 바꿀 수 없습니다."
        description="바꿔야 하면 관리자에게 요청해 주세요."
      />
      <Button type="submit" size="xl" disabled={!agreeLink || linkInvite.isPending || isRefreshing}>
        {linkInvite.isPending ? '확정 중…' : '수강 확정하기'}
      </Button>
    </form>
  );
};

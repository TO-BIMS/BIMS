'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ESSAY_MAX_LENGTH, LEGAL_VERSIONS } from '@repo/db/constants';
import {
  Button,
  CheckboxField,
  FileField,
  HoneypotField,
  Notice,
  TextareaField,
  TextField,
  TrackMark,
} from '@repo/ui';
import { getRemainingMinutes } from '@repo/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { useCreateApplication } from '@/hooks/applications';
import { useRetryAfter } from '@/hooks/form';
import {
  applicationFormSchema,
  type ApplicationFormInput,
  type ApplicationFormValues,
  type ApplyForm as ApplyFormData,
} from '@/lib/schema/applications';

import { TrackBox } from './track-box';

/** 서버 fields 이름 → 화면 칸. 업로드 주소 발급과 신청 저장의 파일 오류는 모두 포트폴리오 칸이다 */
const FORM_FIELDS = new Map<string, keyof ApplicationFormInput>([
  ['name', 'name'],
  ['email', 'email'],
  ['essay', 'essay'],
  ['agreeApplication', 'agreeApplication'],
  ['realEmailConfirmed', 'realEmailConfirmed'],
  ['portfolioKey', 'portfolio'],
  ['fileName', 'portfolio'],
  ['mime', 'portfolio'],
  ['size', 'portfolio'],
]);

export const ApplyForm = ({ course, cohort, options }: ApplyFormData) => {
  const router = useRouter();
  const topNoticeRef = useRef<HTMLDivElement>(null);
  // 버튼이 막히기 전에 연달아 눌러도 한 번만 보낸다
  const isSubmittedRef = useRef(false);
  const { control, handleSubmit, setError } = useForm<
    ApplicationFormInput,
    unknown,
    ApplicationFormValues
  >({
    resolver: zodResolver(applicationFormSchema(options)),
    mode: 'onBlur',
    // 16번: 동의는 미리 체크하지 않는다
    defaultValues: {
      name: '',
      email: '',
      emailConfirm: '',
      portfolio: null,
      essay: '',
      agreeApplication: false,
      realEmailConfirmed: false,
      website: '',
    },
  });

  const [agreeApplication, realEmailConfirmed] = useWatch({
    control,
    name: ['agreeApplication', 'realEmailConfirmed'],
  });

  const createApplication = useCreateApplication(cohort.id);
  const { remainingSec, startRetryAfter } = useRetryAfter();

  const error = createApplication.error instanceof ApiError ? createApplication.error : null;
  const isRateLimited = error?.code === 'RATE_LIMITED';
  // 이 화면에 없는 칸의 오류는 칸 아래에 보여 줄 수 없어 맨 위에 보여 준다
  const isShownInFields =
    !!error?.fields &&
    Object.keys(error.fields).every((name) => {
      const field = FORM_FIELDS.get(name);
      if (field === 'portfolio' || field === 'essay') return options[field] !== 'OFF';
      return field !== undefined;
    });
  const topError = isRateLimited || isShownInFields ? null : error;

  // 제출 버튼은 아래에 있어 맨 위 안내가 안 보일 수 있다
  useEffect(() => {
    if (topError) topNoticeRef.current?.scrollIntoView({ block: 'center' });
  }, [topError]);

  const showServerError = (submitError: unknown) => {
    if (!(submitError instanceof ApiError)) return;
    if (submitError.code === 'RATE_LIMITED') startRetryAfter(submitError.retryAfterSec ?? 0);
    for (const [name, message] of Object.entries(submitError.fields ?? {})) {
      const field = FORM_FIELDS.get(name);
      if (field) setError(field, { message }, { shouldFocus: true });
    }
  };

  const onSubmit = async (values: ApplicationFormValues) => {
    if (isSubmittedRef.current) return;
    isSubmittedRef.current = true;
    try {
      await createApplication.mutateAsync(values);
      router.push(`/apply/${cohort.id}/done`);
    } catch (submitError) {
      isSubmittedRef.current = false;
      showServerError(submitError);
    }
  };

  // 성공한 뒤 완료 화면으로 옮겨 가는 동안에도 막아 두 번 제출되지 않게 한다
  const isBusy = createApplication.isPending || createApplication.isSuccess;

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-18 rounded-[20px] border-1 border-border-default bg-bg-surface p-20 md:gap-26 md:p-40"
    >
      {topError && (
        <div ref={topNoticeRef}>
          <Notice tone="error" title={topError.message} />
        </div>
      )}
      <TrackBox code={course.code} className="flex gap-14 p-18">
        <TrackMark code={course.code} />
        <div>
          <p className="text-13 leading-[18px] font-bold text-text-secondary">지원 과정 · 기수</p>
          <p className="text-16 leading-[24px] font-bold break-keep text-text-primary">
            {course.name} {cohort.name}
          </p>
        </div>
      </TrackBox>
      <TextField
        control={control}
        name="name"
        label="성함"
        required
        placeholder="이름을 입력하세요"
      />
      <TextField
        control={control}
        name="email"
        label="합불 안내 이메일"
        required
        type="email"
        placeholder="example@example.com"
        description="입력한 이메일로 신청 완료 메일이 실제 발송됩니다"
      />
      <TextField
        control={control}
        name="emailConfirm"
        label="이메일 확인"
        required
        type="email"
        placeholder="이메일을 한 번 더 입력하세요"
      />
      {options.portfolio !== 'OFF' && (
        <FileField
          control={control}
          name="portfolio"
          label="포트폴리오"
          required={options.portfolio === 'REQUIRED'}
          accept=".pdf,.docx"
          description="pdf, docx · 1개 · 최대 10MB"
        />
      )}
      {options.essay !== 'OFF' && (
        <TextareaField
          control={control}
          name="essay"
          label="자소서 · 지원 이유와 바라는 목표"
          required={options.essay === 'REQUIRED'}
          rows={5}
          maxLength={ESSAY_MAX_LENGTH}
          placeholder={`${ESSAY_MAX_LENGTH}자 이내로 입력하세요`}
        />
      )}
      <div className="overflow-hidden rounded-md border-1 border-border-default">
        <div className="bg-bg-subtle p-20">
          <p className="text-15 leading-[22px] font-bold text-text-primary">
            개인정보 수집·이용 동의
          </p>
          <ol className="mt-6 list-inside list-decimal text-14 leading-[24px] text-text-body">
            <li>이름, 이메일, 포트폴리오, 자기소개서를 선발 심사와 결과 안내 메일에 씁니다.</li>
            <li>
              포트폴리오 파일은 합격·불합격 처리 직후, 나머지는 24시간 주기 초기화 때 삭제합니다.
            </li>
            <li>동의하지 않으면 신청할 수 없습니다.</li>
          </ol>
          <div className="mt-10 flex items-center gap-6 text-13 leading-[18px]">
            <Link
              href="/legal/application"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-text-link underline"
            >
              자세히 보기 ↗
            </Link>
            {/* shortcut: 시행일은 약관 content 파일(16번)이 생기면 거기서 읽는다 */}
            <span className="text-text-secondary">
              v{LEGAL_VERSIONS.APPLICATION} · 2026.12.15 시행
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-12 px-20 py-16">
          <CheckboxField
            control={control}
            name="agreeApplication"
            label="개인정보 수집·이용에 동의합니다"
            required
          />
          <CheckboxField
            control={control}
            name="realEmailConfirmed"
            label="실제로 사용하는 이메일 주소를 입력했습니다."
            required
            description="데모 체험을 위한 신청 완료·합격 안내 메일이 이 주소로 실제 발송됩니다."
          />
        </div>
      </div>
      <HoneypotField control={control} name="website" />
      <div>
        <Button
          type="submit"
          className="w-full"
          disabled={!agreeApplication || !realEmailConfirmed || isBusy || remainingSec > 0}
        >
          제출하기
        </Button>
        <div role="status">
          {isRateLimited && (remainingSec > 0 || !error?.retryAfterSec) && (
            <Notice
              tone="warning"
              className="mt-12"
              title={error?.message ?? ''}
              description={
                remainingSec > 0
                  ? `약 ${getRemainingMinutes(remainingSec)}분 후 다시 시도할 수 있어요`
                  : undefined
              }
            />
          )}
        </div>
        <p className="mt-12 text-center text-13 leading-[18px] text-text-secondary">
          필수 항목을 입력하고 두 가지에 모두 체크하면 제출할 수 있어요.
        </p>
      </div>
    </form>
  );
};

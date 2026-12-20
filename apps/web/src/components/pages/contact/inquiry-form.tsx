'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { INQUIRY_CONTENT_MAX_LENGTH, LEGAL_VERSIONS } from '@repo/db/constants';
import {
  Button,
  CheckboxField,
  HoneypotField,
  Notice,
  SelectField,
  TextareaField,
  TextField,
  type SelectOption,
} from '@repo/ui';
import { getRemainingMinutes } from '@repo/utils';
import Link from 'next/link';
import { useForm, useWatch, type FieldPath } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { useCourses } from '@/hooks/courses';
import { useRetryAfter } from '@/hooks/form';
import { useCreateInquiry } from '@/hooks/inquiries';
import {
  inquiryFormSchema,
  type InquiryFormInput,
  type InquiryFormValues,
} from '@/lib/schema/inquiries';

import { InquiryDone } from './inquiry-done';

const INQUIRY_TYPE_OPTIONS: SelectOption[] = [
  { value: 'APPLY', label: '수강 신청' },
  { value: 'CURRICULUM', label: '커리큘럼' },
  { value: 'COST', label: '비용·지원금' },
  { value: 'ETC', label: '기타' },
];

export const InquiryForm = () => {
  const form = useForm<InquiryFormInput, unknown, InquiryFormValues>({
    resolver: zodResolver(inquiryFormSchema),
    mode: 'onBlur',
    // 16번: 동의는 미리 체크하지 않는다
    defaultValues: {
      name: '',
      email: '',
      courseId: null,
      content: '',
      agreeInquiry: false,
      realEmailConfirmed: false,
      website: '',
    },
  });

  const createInquiry = useCreateInquiry();

  const { data: courses = [] } = useCourses();

  const { remainingSec, startRetryAfter } = useRetryAfter();

  const [agreeInquiry, realEmailConfirmed] = useWatch({
    control: form.control,
    name: ['agreeInquiry', 'realEmailConfirmed'],
  });

  const showServerError = (error: Error) => {
    if (!(error instanceof ApiError)) return;
    if (error.code === 'RATE_LIMITED') startRetryAfter(error.retryAfterSec ?? 0);
    for (const [field, message] of Object.entries(error.fields ?? {})) {
      form.setError(field as FieldPath<InquiryFormInput>, { message });
    }
  };

  const onSubmit = (values: InquiryFormValues) =>
    createInquiry.mutate(values, { onError: showServerError });

  const error = createInquiry.error instanceof ApiError ? createInquiry.error : null;
  const isRateLimited = error?.code === 'RATE_LIMITED';

  if (createInquiry.isSuccess) return <InquiryDone />;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-20 rounded-[20px] border-1 border-border-default bg-bg-surface p-20 md:p-40"
    >
      <TextField
        control={form.control}
        name="name"
        label="성함"
        required
        placeholder="이름을 입력하세요"
      />

      <TextField
        control={form.control}
        name="email"
        label="답변받을 이메일"
        required
        type="email"
        placeholder="example@example.com"
      />

      <div className="grid gap-20 md:grid-cols-2">
        <SelectField
          control={form.control}
          name="type"
          label="문의 유형"
          required
          placeholder="선택하세요"
          options={INQUIRY_TYPE_OPTIONS}
          description="문의 유형: 수강 신청 · 커리큘럼 · 비용·지원금 · 기타"
        />

        <SelectField
          control={form.control}
          name="courseId"
          label="관련 과정"
          placeholder="선택 안 함"
          options={courses.map((course) => ({ value: course.id, label: course.name }))}
        />
      </div>
      <TextareaField
        control={form.control}
        name="content"
        label="문의 내용"
        required
        rows={5}
        maxLength={INQUIRY_CONTENT_MAX_LENGTH}
        placeholder="문의 내용을 입력하세요"
      />
      <div className="overflow-hidden rounded-md border-1 border-border-default">
        <div className="bg-bg-subtle p-20">
          <p className="text-15 leading-[22px] font-bold text-text-primary">
            개인정보 수집·이용 동의
          </p>
          <ol className="mt-6 list-inside list-decimal text-14 leading-[24px] text-text-body">
            <li>이름, 이메일, 문의 내용을 답변 메일에 씁니다.</li>
            <li>24시간 주기 초기화 때 삭제합니다.</li>
            <li>동의하지 않으면 문의할 수 없습니다.</li>
          </ol>
          <div className="mt-10 flex items-center gap-6 text-13 leading-[18px]">
            <Link
              href="/legal/inquiry"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-text-link underline"
            >
              자세히 보기 ↗
            </Link>
            {/* shortcut: 시행일은 약관 content 파일(16번)이 생기면 거기서 읽는다 */}
            <span className="text-text-secondary">v{LEGAL_VERSIONS.INQUIRY} · 2026.12.15 시행</span>
          </div>
        </div>
        <div className="flex flex-col gap-12 px-20 py-16">
          <CheckboxField
            control={form.control}
            name="agreeInquiry"
            label="개인정보 수집·이용에 동의합니다"
            required
          />
          <CheckboxField
            control={form.control}
            name="realEmailConfirmed"
            label="실제로 사용하는 이메일 주소를 입력했습니다."
            required
            description="문의 답변 메일이 이 주소로 실제 발송됩니다."
          />
        </div>
      </div>
      <HoneypotField control={form.control} name="website" />
      {error && !error.fields && !isRateLimited && <Notice tone="error" title={error.message} />}
      <Button
        type="submit"
        disabled={
          !agreeInquiry || !realEmailConfirmed || createInquiry.isPending || remainingSec > 0
        }
      >
        문의 접수하기
      </Button>
      <div role="status">
        {isRateLimited && (remainingSec > 0 || !error?.retryAfterSec) && (
          <Notice
            tone="warning"
            title={error?.message ?? ''}
            description={
              remainingSec > 0
                ? `약 ${getRemainingMinutes(remainingSec)}분 후 다시 시도할 수 있어요`
                : undefined
            }
          />
        )}
      </div>
    </form>
  );
};

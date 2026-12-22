'use client';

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
import { useForm, useWatch } from 'react-hook-form';

import type { ApiError } from '@/api/core';
import type { ApplyForm as ApplyFormData } from '@/lib/schema/applications';

import { TrackBox } from './track-box';

type ApplyFormProps = ApplyFormData & {
  /** 신청 저장 실패. API를 연결하면 mutation의 error로 바꾼다 */
  error?: ApiError;
};

export const ApplyForm = ({ course, cohort, options, error }: ApplyFormProps) => {
  const { control } = useForm({
    mode: 'onBlur',
    // 16번: 동의는 미리 체크하지 않는다
    defaultValues: {
      name: '',
      email: '',
      emailConfirm: '',
      portfolio: null as File | null,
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

  const isRateLimited = error?.code === 'RATE_LIMITED';

  return (
    <form
      noValidate
      // SPEC: 05 API를 연결하기 전에는 제출해도 아무 일도 하지 않는다 (2026-12-22 PM 결정)
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-col gap-18 rounded-[20px] border-1 border-border-default bg-bg-surface p-20 md:gap-26 md:p-40"
    >
      {error && !isRateLimited && <Notice tone="error" title={error.message} />}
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
          disabled={!agreeApplication || !realEmailConfirmed}
        >
          제출하기
        </Button>
        <div role="status">
          {isRateLimited && (
            <Notice
              tone="warning"
              className="mt-12"
              title={error.message}
              description={
                error.retryAfterSec
                  ? `약 ${getRemainingMinutes(error.retryAfterSec)}분 후 다시 시도할 수 있어요`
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

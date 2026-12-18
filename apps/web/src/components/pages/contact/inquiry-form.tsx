'use client';

import { INQUIRY_CONTENT_MAX_LENGTH, LEGAL_VERSIONS } from '@repo/db/constants';
import {
  CheckboxField,
  HoneypotField,
  SelectField,
  TextareaField,
  TextField,
  type SelectOption,
} from '@repo/ui';
import Link from 'next/link';
import { useForm } from 'react-hook-form';

import type { CreateInquiryRequest } from '@/lib/schema/inquiries';

const INQUIRY_TYPE_OPTIONS: SelectOption[] = [
  { value: 'APPLY', label: '수강 신청' },
  { value: 'CURRICULUM', label: '커리큘럼' },
  { value: 'COST', label: '비용·지원금' },
  { value: 'ETC', label: '기타' },
];

export const InquiryForm = () => {
  const form = useForm<CreateInquiryRequest>();

  return (
    <form
      noValidate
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

        {/* 과정 목록은 과정 API(04번) 연결 때 채운다 */}
        <SelectField
          control={form.control}
          name="courseId"
          label="관련 과정"
          placeholder="선택 안 함"
          options={[]}
        />
      </div>
      <TextareaField
        control={form.control}
        name="content"
        label="문의 내용"
        required
        maxLength={INQUIRY_CONTENT_MAX_LENGTH}
        placeholder="문의 내용을 입력하세요"
      />
      <div className="overflow-hidden rounded-sm border-1 border-border-default">
        <div className="bg-bg-subtle p-16">
          <p className="text-14 leading-[20px] font-bold text-text-primary">
            개인정보 수집·이용 동의
          </p>
          <ol className="mt-6 text-13 leading-[18px] text-text-secondary">
            <li>이름, 이메일, 문의 내용을 답변 메일에 씁니다.</li>
            <li>24시간 주기 초기화 때 삭제합니다.</li>
            <li>동의하지 않으면 문의할 수 없습니다.</li>
          </ol>
          <div className="mt-12 flex items-center gap-6 text-13 leading-[18px]">
            <Link
              href="/legal/inquiry"
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-link underline"
            >
              자세히 보기 ↗
            </Link>
            {/* shortcut: 시행일은 약관 content 파일(16번)이 생기면 거기서 읽는다 */}
            <span className="text-text-secondary">v{LEGAL_VERSIONS.INQUIRY} · 2026.12.15 시행</span>
          </div>
        </div>
        <div className="flex flex-col gap-12 p-16">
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
      <button
        type="submit"
        className="min-h-44 self-start rounded-[10px] bg-action-primary px-28 py-10 text-15 leading-[22px] font-bold text-text-inverse hover:bg-action-primary-hover disabled:bg-base-100 disabled:text-text-secondary"
      >
        문의 보내기
      </button>
      {/* 요청 제한 안내 자리 (제출 버튼 바로 아래) */}
    </form>
  );
};

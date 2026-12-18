'use client';

import { LEGAL_VERSIONS } from '@repo/db/constants';
import Link from 'next/link';
import { useForm } from 'react-hook-form';

import { TextField } from '@/components/ui/form';
import type { CreateInquiryRequest } from '@/lib/schema/inquiries';

import { SelectArrow } from './select-arrow';

// 빈 값("선택하세요"·"선택 안 함")이 골라져 있으면 글자를 placeholder처럼 회색으로 보여 준다
const SELECT_CLASS =
  'w-full appearance-none rounded-sm border-1 border-border-default bg-bg-surface py-10 pr-40 pl-12 text-16 text-text-primary focus:border-border-brand focus:outline-none has-[option[value=""]:checked]:text-text-secondary *:text-text-primary';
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
        <div className="flex flex-col gap-6">
          <label
            htmlFor="inquiry-type"
            className="text-14 leading-[20px] font-bold text-text-primary"
          >
            문의 유형 <span className="font-normal text-text-link">(필수)</span>
          </label>
          <div className="relative">
            <select
              id="inquiry-type"
              defaultValue=""
              aria-describedby="inquiry-type-help"
              className={SELECT_CLASS}
            >
              <option value="">선택하세요</option>
              <option value="APPLY">수강 신청</option>
              <option value="CURRICULUM">커리큘럼</option>
              <option value="COST">비용·지원금</option>
              <option value="ETC">기타</option>
            </select>
            <SelectArrow />
          </div>
          <p id="inquiry-type-help" className="text-12 leading-[16px] text-text-secondary">
            문의 유형: 수강 신청 · 커리큘럼 · 비용·지원금 · 기타
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <label
            htmlFor="inquiry-course"
            className="text-14 leading-[20px] font-bold text-text-primary"
          >
            관련 과정 <span className="font-normal text-text-secondary">(선택)</span>
          </label>
          <div className="relative">
            <select id="inquiry-course" defaultValue="" className={SELECT_CLASS}>
              <option value="">선택 안 함</option>
            </select>
            <SelectArrow />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <label
          htmlFor="inquiry-content"
          className="text-14 leading-[20px] font-bold text-text-primary"
        >
          문의 내용 <span className="font-normal text-text-link">(필수)</span>
        </label>
        <textarea
          id="inquiry-content"
          rows={6}
          placeholder="문의 내용을 입력하세요"
          className="resize-none rounded-sm border-1 border-border-default px-12 py-10 text-16 placeholder:text-text-secondary focus:border-border-brand focus:outline-none"
        />
        <p className="text-right text-13 leading-[18px] text-text-secondary">0/1000</p>
      </div>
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
          <div className="flex items-start gap-8">
            <input
              id="inquiry-agree"
              type="checkbox"
              className="mt-1 size-18 accent-action-primary"
            />
            <label
              htmlFor="inquiry-agree"
              className="text-14 leading-[20px] font-bold text-text-primary"
            >
              개인정보 수집·이용에 동의합니다{' '}
              <span className="font-normal text-text-link">(필수)</span>
            </label>
          </div>

          <div className="flex items-start gap-8">
            <input
              id="inquiry-real-email"
              type="checkbox"
              aria-describedby="inquiry-real-email-help"
              className="mt-1 size-18 accent-action-primary"
            />
            <div>
              <label
                htmlFor="inquiry-real-email"
                className="text-14 leading-[20px] font-bold text-text-primary"
              >
                실제로 사용하는 이메일 주소를 입력했습니다.{' '}
                <span className="font-normal text-text-link">(필수)</span>
              </label>
              <p
                id="inquiry-real-email-help"
                className="mt-2 text-13 leading-[18px] text-text-secondary"
              >
                문의 답변 메일이 이 주소로 실제 발송됩니다.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="inquiry-website">웹사이트</label>
        <input id="inquiry-website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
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

'use client';

import { InquiryForm } from './inquiry-form';

export const InquiryWrite = () => {
  return (
    <section>
      <p className="mb-4 text-14 leading-[20px] font-bold text-text-link">CONTACT</p>
      <h1 className="text-24 leading-[32px] font-bold text-text-primary">문의하기</h1>
      <p className="mt-8 mb-24 text-16 leading-[24px] text-text-body">
        비공개 1:1 문의는 이 폼을 이용해 주세요. 공개로 남기는 질문은{' '}
        <strong className="text-text-link">커뮤니티</strong>가 더 빨라요.
      </p>
      <InquiryForm />
    </section>
  );
};

'use client';

import Link from 'next/link';

import { PageHeading } from '@/components/ui';

import { InquiryForm } from './inquiry-form';

export const InquiryWrite = () => {
  return (
    <section>
      <PageHeading
        label="CONTACT"
        title="문의하기"
        description={
          <>
            비공개 1:1 문의는 이 폼을 이용해 주세요. 공개로 남기는 질문은{' '}
            <Link href="/board" className="font-bold text-text-link hover:underline">
              커뮤니티
            </Link>
            가 더 빨라요.
          </>
        }
        className="mb-18 md:mb-28"
      />
      <InquiryForm />
    </section>
  );
};

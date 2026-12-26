'use client';

import Link from 'next/link';
import { useState } from 'react';

import { PageHeading } from '@/components/ui';

import { InquiryDone } from './inquiry-done';
import { InquiryForm } from './inquiry-form';

export const InquiryWrite = () => {
  const [isDone, setIsDone] = useState(false);

  // SPEC: 11 접수가 끝나면 제목 머리 없이 완료 카드만 보인다 (2026-12-21 PM 결정)
  if (isDone) return <InquiryDone />;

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
            가 더 빠릅니다.
          </>
        }
        className="mb-18 md:mb-28"
      />
      <InquiryForm onSuccess={() => setIsDone(true)} />
    </section>
  );
};

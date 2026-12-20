import { buttonVariants } from '@repo/ui';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

export const InquiryDone = () => {
  const titleRef = useRef<HTMLHeadingElement>(null);

  // 폼이 사라지며 잃은 포커스를 옮겨 접수된 것을 화면 읽기 프로그램이 읽게 한다
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <div className="rounded-[20px] border-1 border-border-default bg-bg-surface p-20 text-center md:p-40">
      <h2
        ref={titleRef}
        tabIndex={-1}
        className="text-20 leading-[28px] font-bold text-text-primary"
      >
        문의가 접수되었습니다
      </h2>
      <p className="mt-8 text-16 leading-[24px] text-text-body">
        답변은 입력하신 이메일로 보내 드립니다
      </p>
      <Link href="/" className={buttonVariants({ className: 'mt-24' })}>
        홈으로
      </Link>
    </div>
  );
};

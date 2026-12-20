import { buttonVariants, Icon } from '@repo/ui';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

export const InquiryDone = () => {
  const titleRef = useRef<HTMLHeadingElement>(null);

  // 폼이 사라지며 잃은 포커스를 옮겨 접수된 것을 화면 읽기 프로그램이 읽게 한다
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <div className="mx-auto max-w-642 rounded-[20px] border-1 border-border-default bg-bg-surface p-24 text-center md:p-48">
      <span className="inline-flex size-72 items-center justify-center rounded-full bg-bg-brand text-action-primary">
        <Icon type="mail" className="size-30" />
      </span>
      <h2
        ref={titleRef}
        tabIndex={-1}
        className="mt-24 font-ibm-plex text-24 leading-[34px] font-bold text-text-primary md:text-28 md:leading-[40px]"
      >
        문의가 접수되었습니다
      </h2>
      <p className="mt-12 text-16 leading-[24px] text-text-body">
        답변은 입력하신 이메일로 보내 드립니다
      </p>
      <Link href="/" className={buttonVariants({ className: 'mt-28' })}>
        홈으로
      </Link>
    </div>
  );
};

import { cn, Logo, PageContainer } from '@repo/ui';

import { CONTACT_EMAIL } from '@/lib/constants';

type TermsLinkProps = { path: string; label: string; className?: string };

// 약관 페이지는 web에만 있다(16번). 주소 값이 없는 Preview에서는 글자만 보인다
const TermsLink = ({ path, label, className }: TermsLinkProps) => {
  const baseUrl = process.env.APP_BASE_URL;
  if (!baseUrl) return <span className={className}>{label}</span>;
  return (
    <a href={`${baseUrl}${path}`} className={cn('hover:underline', className)}>
      {label}
    </a>
  );
};

/** 소개 사이트 공통 푸터 (ABT-00) */
export const SiteFooter = () => (
  <footer>
    <PageContainer
      width={1600}
      bgClassName="bg-bg-sidebar px-20 py-56 md:py-72"
      className="grid gap-24 text-14 leading-[24px] text-text-inverse md:grid-cols-[1fr_auto] md:gap-20 md:text-16 md:leading-[26px]"
    >
      <Logo brand="team-one-white" />
      <div className="flex flex-col gap-4 text-brand-lavender-200 md:col-start-1">
        <p>이스트캠프 FE 16기 팀 프로젝트</p>
        <p>이 사이트의 일부 이미지는 AI로 만들었습니다.</p>
      </div>
      <div className="flex flex-col gap-4 md:col-start-2 md:row-span-3 md:row-start-1 md:items-end md:self-end">
        <p className="flex gap-8 md:gap-10">
          <TermsLink path="/terms" label="이용약관" />
          <span aria-hidden="true" className="text-brand-lavender-200">
            ·
          </span>
          {/* 16번: "개인정보처리방침"은 굵게 */}
          <TermsLink path="/privacy" label="개인정보처리방침" className="font-bold" />
        </p>
        <p>
          문의{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="hover:underline">
            {CONTACT_EMAIL}
          </a>
        </p>
      </div>
      <small className="text-12 leading-[18px] text-brand-lavender-200 md:col-start-1">
        © 2027 T/O BIMS (bims.kr). All rights reserved.
      </small>
    </PageContainer>
  </footer>
);

import { Icon, PageContainer } from '@repo/ui';

import { COMMON_NOTICE } from '@/content/legal';
import type { LegalDocument } from '@/types/legal';

import { LegalSectionBlock } from './legal-section-block';

const formatKoreanDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number);
  return `${year}년 ${month}월 ${day}일`;
};

/** 약관·동의 전문 페이지. /terms, /privacy, /legal/[doc]가 같이 쓴다 (WEB-16) */
export const LegalPage = ({ document }: { document: LegalDocument }) => (
  <PageContainer>
    {/* 본문 720 + 카드 좌우 여백 40·테두리 1 */}
    <article className="mx-auto wrap-break-word break-keep md:max-w-802">
      <h1 className="font-ibm-plex text-25 leading-[33px] font-bold text-text-primary md:text-34 md:leading-[44px]">
        {document.title}
      </h1>
      <p className="mt-6 text-14 leading-[20px] text-text-secondary">
        버전 {document.version} · {formatKoreanDate(document.effectiveDate)} 시행
      </p>
      <div className="mt-24 flex flex-col gap-32 rounded-xl border-1 border-border-default bg-bg-surface px-24 py-28 md:px-40 md:py-40">
        <div className="flex flex-col gap-12 text-14 leading-[24px] text-text-body">
          <div className="rounded-md bg-bg-brand-subtle px-20 py-16">
            <p className="font-bold text-text-primary">세 줄 요약</p>
            <ol className="mt-6 list-decimal pl-20">
              {document.summary.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
          </div>
          <div className="rounded-md border-1 border-border-default px-20 py-16">
            <div className="flex items-center gap-8">
              {/* Notice의 안내 아이콘과 같은 모양(느낌표를 뒤집은 i) */}
              <Icon type="alert-circle" className="size-20 shrink-0 rotate-180 text-text-link" />
              <p className="font-bold text-text-primary">프로젝트 안내</p>
            </div>
            <ul className="mt-6 list-disc pl-20">
              {COMMON_NOTICE.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
        {document.sections.map((section) => (
          <LegalSectionBlock
            key={section.heading ?? document.title}
            section={section}
            title={document.title}
          />
        ))}
      </div>
    </article>
  </PageContainer>
);

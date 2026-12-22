import Link from 'next/link';

import type { LegalDocument } from '@/types/legal';

type ConsentSummaryProps = {
  document: LegalDocument;
  /** 약관 전문 페이지. 작성 중인 입력이 사라지지 않게 새 탭으로 연다 (16번) */
  href: string;
};

/** 신청·문의·계정 연동 폼의 개인정보 동의 요약 */
export const ConsentSummary = ({ document, href }: ConsentSummaryProps) => (
  <div className="bg-bg-subtle p-20">
    <p className="text-15 leading-[22px] font-bold text-text-primary">개인정보 수집·이용 동의</p>
    <ol className="mt-6 list-inside list-decimal text-14 leading-[24px] text-text-body">
      {document.summary.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ol>
    <div className="mt-10 flex items-center gap-6 text-13 leading-[18px]">
      <Link
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-bold text-text-link underline"
      >
        자세히 보기 ↗
      </Link>
      <span className="text-text-secondary">
        v{document.version} · {document.effectiveDate.replaceAll('-', '.')} 시행
      </span>
    </div>
  </div>
);

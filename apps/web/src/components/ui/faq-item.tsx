import { cn } from '@repo/ui';
import type { ReactNode } from 'react';

type FaqItemProps = { question: ReactNode; answer: string; className?: string };

/** 홈과 기수 상세가 같이 쓰는 FAQ 한 줄. 누르면 답변이 400ms 동안 펼쳐진다 */
export const FaqItem = ({ question, answer, className }: FaqItemProps) => (
  // 닫힐 때도 움직이도록 내용 영역(::details-content)의 줄 높이를 0fr ↔ 1fr로 바꾼다
  <details
    className={cn(
      'py-16 details-content:grid details-content:grid-rows-[0fr] details-content:transition-[grid-template-rows,content-visibility] details-content:transition-discrete details-content:duration-400 details-content:ease-[ease-in-out] open:details-content:grid-rows-[1fr] motion-reduce:details-content:transition-none',
      className,
    )}
  >
    <summary className="flex cursor-pointer items-center gap-16 text-16 leading-[24px] font-bold text-text-primary">
      {question}
    </summary>
    <div className="overflow-hidden">
      <p className="mt-16 text-15 leading-[22px] text-text-body">{answer}</p>
    </div>
  </details>
);

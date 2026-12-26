import { ESSAY_MAX_LENGTH } from '@repo/db/constants';

export const EssayCard = ({ essay }: { essay: string | null }) => (
  <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
    <h2 className="text-17 leading-[26px] font-bold text-text-primary">
      자소서 · 지원 이유와 바라는 목표
    </h2>
    {essay ? (
      <>
        <p className="mt-16 text-15 leading-[26px] wrap-break-word whitespace-pre-wrap text-text-body">
          {essay}
        </p>
        <p className="mt-12 text-right text-13 text-text-secondary">
          {essay.length} / {ESSAY_MAX_LENGTH}자
        </p>
      </>
    ) : (
      <p className="mt-16 text-15 text-text-secondary">제출한 자기소개서가 없습니다.</p>
    )}
  </section>
);

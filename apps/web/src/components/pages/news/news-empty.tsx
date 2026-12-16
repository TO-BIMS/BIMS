export const NewsEmpty = () => (
  <div className="flex flex-col items-center rounded-lg border-1 border-border-default bg-bg-surface px-20 py-80 text-center">
    <span className="flex size-56 items-center justify-center rounded-full bg-bg-brand text-action-primary">
      <svg aria-hidden viewBox="0 0 24 24" className="size-24" fill="none" stroke="currentColor">
        <path d="M5 4h14v16H5z" strokeWidth={1.5} strokeLinejoin="round" />
        <path d="M8 9h8M8 13h8M8 17h5" strokeWidth={1.5} strokeLinecap="round" />
      </svg>
    </span>
    {/* SPEC: 09 완료 기준 문구 "아직 작성된 글이 없습니다." (시안의 "없어요."보다 명세 우선) */}
    <p className="mt-16 text-16 leading-[24px] font-bold text-text-primary">
      아직 작성된 글이 없습니다.
    </p>
    <p className="mt-4 text-14 leading-[20px] text-text-secondary">
      새 글이 올라오면 이곳에서 볼 수 있어요.
    </p>
  </div>
);

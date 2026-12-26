type SectionTitleProps = { eyebrow?: string; title: string };

/** 어두운 바탕 위 구역 제목 */
export const SectionTitle = ({ eyebrow, title }: SectionTitleProps) => (
  <div>
    {eyebrow && (
      <p className="mb-6 text-14 leading-[20px] font-bold text-action-secondary">{eyebrow}</p>
    )}
    <h2 className="font-ibm-plex text-22 leading-[33px] font-bold break-keep text-text-inverse md:text-30 md:leading-[45px]">
      {title}
    </h2>
  </div>
);

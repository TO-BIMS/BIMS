import type { LegalSection } from '@/types/legal';

import { EmailLinkText } from './email-link-text';
import { LegalTable } from './legal-table';

// 한 절 안에서는 표 → 문단 → 목록 순서로 그리면 모든 원문의 순서와 맞다
export const LegalSectionBlock = ({ section, title }: { section: LegalSection; title: string }) => {
  const List = section.ordered ? 'ol' : 'ul';

  return (
    <section className="flex flex-col gap-10 text-15 leading-[28px] text-text-body">
      {section.heading && (
        <h2 className="font-ibm-plex text-18 leading-[26px] font-bold text-text-primary">
          {section.heading}
        </h2>
      )}
      {section.table && <LegalTable {...section.table} label={section.heading ?? title} />}
      {section.paragraphs?.map((text) => (
        <p key={text}>
          <EmailLinkText text={text} />
        </p>
      ))}
      {section.items && (
        <List className={`pl-20 ${section.ordered ? 'list-decimal' : 'list-disc'}`}>
          {section.items.map((text) => (
            <li key={text}>
              <EmailLinkText text={text} />
            </li>
          ))}
        </List>
      )}
    </section>
  );
};

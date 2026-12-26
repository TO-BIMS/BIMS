import { cn } from '@repo/ui';

import type { LegalSection } from '@/types/legal';

import { EmailLinkText } from './email-link-text';

type LegalTableProps = NonNullable<LegalSection['table']> & { label: string };

/** 2열 동의 표는 모바일에서 항목 아래에 내용을 쌓고, 그보다 넓은 표는 가로로 스크롤한다 (WEB-16) */
export const LegalTable = ({ head, rows, label }: LegalTableProps) => {
  const isStacked = head.length === 2;

  return (
    <div
      role="region"
      aria-label={label}
      // 키보드로도 가로 스크롤할 수 있게 한다
      tabIndex={isStacked ? undefined : 0}
      className="overflow-x-auto rounded-md border-1 border-border-default"
    >
      <table
        className={cn(
          'w-full text-left text-15 leading-[26px]',
          isStacked ? 'block md:table' : 'min-w-700',
        )}
      >
        <thead className={cn('bg-bg-subtle', isStacked && 'hidden md:table-header-group')}>
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col" className="px-16 py-12 font-bold text-text-primary">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={cn(isStacked && 'block md:table-row-group')}>
          {rows.map(([name = '', ...cells], index) => (
            <tr
              key={name}
              className={cn(
                'border-t-1 border-border-default',
                isStacked && 'block px-16 py-12 md:table-row',
                isStacked && index === 0 && 'border-t-0 md:border-t-1',
              )}
            >
              <th
                scope="row"
                className={cn(
                  'align-top font-bold text-text-primary',
                  isStacked
                    ? 'block md:table-cell md:w-180 md:px-16 md:py-12'
                    : 'w-100 px-16 py-12',
                )}
              >
                {name}
              </th>
              {cells.map((cell) => (
                <td
                  key={cell}
                  className={cn(
                    'align-top text-text-body',
                    isStacked ? 'block md:table-cell md:px-16 md:py-12' : 'px-16 py-12',
                  )}
                >
                  <EmailLinkText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

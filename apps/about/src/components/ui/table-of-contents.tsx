'use client';

import { cn, Icon } from '@repo/ui';
import { useEffect, useState } from 'react';

export type TocGroup = {
  id: string;
  title: string;
  items: { id: string; title: string }[];
};

/** 본문 목차 (ABT-02·03). 1280px부터 왼쪽에 고정하고, 그보다 좁으면 헤더 아래에 접어 둔다 */
export const TableOfContents = ({ groups }: { groups: TocGroup[] }) => {
  const [isOpen, setIsOpen] = useState(false);
  // 카테고리는 한 번에 하나만 펼친다
  const [activeGroupId, setActiveGroupId] = useState<string | null>(groups[0]?.id ?? null);
  const [currentItemId, setCurrentItemId] = useState<string | null>(null);
  const close = () => setIsOpen(false);

  // 제목이 화면 위쪽 30%까지 올라온 마지막 항목을 지금 읽는 항목으로 보고, 그 카테고리를 펼친다
  useEffect(() => {
    // 묶음의 첫 항목은 묶음 제목부터 시작한 것으로 본다
    const items = groups.flatMap((group) =>
      group.items.map(({ id }, index) => ({
        id,
        groupId: group.id,
        headingId: index === 0 ? group.id : id,
      })),
    );
    let currentId: string | undefined;

    const update = () => {
      // 200 = 목차로 이동했을 때 제목이 멈추는 위치(최대 176)보다 아래. 세로가 짧은 화면에서 쓴다
      // 360 = 세로가 긴 화면에서 짧은 섹션을 눌렀을 때 바로 다음 제목까지 넘어가지 않는 위치
      const line = Math.min(Math.max(window.innerHeight * 0.3, 200), 360);
      const { scrollHeight } = document.documentElement;
      // 짧은 마지막 섹션은 30%까지 올라오지 못하므로 페이지 끝에서는 마지막 항목으로 본다
      const isPageEnd =
        window.scrollY > 0 && window.scrollY + window.innerHeight >= scrollHeight - 2;
      const current = isPageEnd
        ? items.at(-1)
        : items
            .filter(({ headingId }) => {
              const heading = document.getElementById(headingId);
              return heading && heading.getBoundingClientRect().top <= line;
            })
            .at(-1);
      // 항목이 바뀔 때만 펼쳐서, 직접 여닫은 카테고리를 스크롤마다 되돌리지 않는다
      if (current?.id === currentId) return;
      currentId = current?.id;
      setCurrentItemId(current?.id ?? null);
      if (current) setActiveGroupId(current.groupId);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [groups]);

  return (
    <div className="pointer-events-none sticky top-84 z-10 px-20 md:top-108 min-[1280px]:absolute min-[1280px]:inset-0">
      <div className="mx-auto h-full w-full max-w-568 md:max-w-1600 min-[1280px]:py-120">
        <nav
          aria-label="목차"
          className="pointer-events-auto relative h-48 min-[1280px]:sticky min-[1280px]:top-120 min-[1280px]:h-auto min-[1280px]:max-h-[calc(100dvh-140px)] min-[1280px]:w-280 min-[1280px]:overflow-x-hidden min-[1280px]:overflow-y-auto"
        >
          {/* 펼쳐도 본문이 밀리지 않게 본문 위에 띄운다 */}
          <div className="absolute inset-x-0 top-0 rounded-[14px] border-1 border-border-brand-subtle bg-bg-brand min-[1280px]:static min-[1280px]:border-0 min-[1280px]:bg-transparent">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls="toc-list"
              onClick={() => setIsOpen(!isOpen)}
              className="flex h-46 w-full items-center justify-between px-16 text-14 font-bold text-text-primary min-[1280px]:hidden"
            >
              목차
              <Icon
                type="chevron-down"
                className={cn('size-20 transition-transform', isOpen && 'rotate-180')}
              />
            </button>
            <p className="hidden text-17 leading-[26px] font-bold text-text-primary min-[1280px]:block">
              목차
            </p>
            <ul
              id="toc-list"
              className={cn(
                'max-h-[calc(100dvh-180px)] overflow-x-hidden overflow-y-auto px-16 pb-10 text-14 leading-[24px] text-text-secondary min-[1280px]:block min-[1280px]:max-h-none min-[1280px]:p-0 min-[1280px]:text-16 min-[1280px]:leading-[26px]',
                !isOpen && 'hidden',
              )}
            >
              {groups.map((group) => {
                const isActive = group.id === activeGroupId;

                return (
                  <li key={group.id} className="min-[1280px]:first:pt-12">
                    <button
                      type="button"
                      aria-expanded={isActive}
                      aria-controls={`toc-${group.id}`}
                      onClick={() => setActiveGroupId(isActive ? null : group.id)}
                      className={cn(
                        'flex w-full items-center justify-between gap-8 py-10 text-left font-bold hover:underline',
                        isActive ? 'text-brand-periwinkle-600' : 'text-text-primary',
                      )}
                    >
                      {group.title}
                      <Icon
                        type="chevron-down"
                        className={cn(
                          'size-20 shrink-0 transition-transform',
                          isActive && 'rotate-180',
                        )}
                      />
                    </button>
                    <ol
                      id={`toc-${group.id}`}
                      hidden={!isActive}
                      className="flex flex-col gap-8 pb-10 min-[1280px]:gap-10"
                    >
                      {group.items.map((item, index) => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            onClick={close}
                            aria-current={item.id === currentItemId ? 'location' : undefined}
                            className="hover:underline aria-[current=location]:font-bold aria-[current=location]:text-brand-periwinkle-600"
                          >
                            {index + 1}. {item.title}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      </div>
    </div>
  );
};

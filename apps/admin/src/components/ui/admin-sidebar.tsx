'use client';

import { cn, Icon, Logo } from '@repo/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useAdminMe } from '@/hooks/admin-users';
import { usePendingBlock } from '@/hooks/dashboard';
import { getCurrentMenuHref, getVisibleMenu } from '@/lib/utils/menu';

/** ADM-00 왼쪽 메뉴. 권한에 맞는 항목만 보인다 (03번) */
export const AdminSidebar = () => {
  const { data: me } = useAdminMe();
  const { data: pending } = usePendingBlock();
  const currentHref = getCurrentMenuHref(usePathname());

  return (
    <div className="w-248 shrink-0 bg-bg-sidebar">
      {/* 38 = 데모 배너 높이. 맨 위에 있을 때도 메뉴 끝이 화면 밖으로 나가지 않는다 */}
      <div className="sticky top-0 max-h-[calc(100dvh-38px)] [scrollbar-color:var(--color-border-dark)_transparent] overflow-y-auto px-12 pt-22 pb-24">
        <Link href="/" className="ml-8 inline-block">
          <Logo brand="bims-white" />
        </Link>
        <nav aria-label="관리자 메뉴" className="mt-24">
          {getVisibleMenu(me).map(({ title, items }) => (
            <div key={title ?? 'home'}>
              {title && (
                <p className="px-8 pt-16 pb-6 text-12 leading-[18px] font-bold text-text-muted">
                  {title}
                </p>
              )}
              <ul aria-label={title}>
                {items.map((item) => {
                  const isCurrent = item.href === currentHref;
                  const count = item.pending && pending?.[item.pending]?.total;

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={cn(
                          'flex h-39 items-center gap-10 rounded-[10px] px-12 text-14 leading-[20px]',
                          isCurrent
                            ? 'bg-action-primary font-bold text-text-inverse'
                            : 'text-text-inverse-muted hover:bg-bg-dark-card',
                        )}
                      >
                        <Icon type={item.icon} className="size-18 shrink-0" />
                        {item.label}
                        {!!count && (
                          <span className="ml-auto rounded-full bg-bg-dark-card px-12 py-4 text-13 leading-[20px] font-bold text-action-secondary">
                            <span className="sr-only">처리할 일 </span>
                            {count}
                            <span className="sr-only">건</span>
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
};

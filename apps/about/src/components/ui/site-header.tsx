'use client';

import { cn, Icon, Logo, PageContainer } from '@repo/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { GITHUB_URL } from '@/lib/constants';

const NAV_LINKS = [
  { href: '/guide', label: '튜토리얼' },
  { href: '/project', label: '프로젝트' },
  { href: '/team', label: '팀 소개' },
];

const LINK_CLASS =
  'font-medium text-text-primary underline-offset-4 hover:underline aria-[current=page]:font-bold aria-[current=page]:underline';

/** 소개 사이트 공통 헤더 (ABT-00). 모바일은 햄버거 버튼으로 메뉴를 펼친다 */
export const SiteHeader = () => {
  const pathname = usePathname();
  // 메뉴를 연 경로를 기억한다. 다른 페이지로 가면(로고·뒤로 가기 포함) 저절로 닫힌다
  const [menuOpenedAt, setMenuOpenedAt] = useState<string | null>(null);
  const isMenuOpen = menuOpenedAt === pathname;
  const closeMenu = () => setMenuOpenedAt(null);

  useEffect(() => {
    if (!isMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpenedAt(null);
    };
    // 바깥을 누르거나 초점이 나가면 닫는다. 햄버거 버튼은 스스로 여닫으므로 뺀다
    const closeOnOutside = (event: Event) => {
      const isInside =
        event.target instanceof Element &&
        event.target.closest('#mobile-menu, [aria-controls="mobile-menu"]');
      if (!isInside) setMenuOpenedAt(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('focusin', closeOnOutside);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOnOutside);
      document.removeEventListener('focusin', closeOnOutside);
    };
  }, [isMenuOpen]);

  return (
    <header
      className={cn(
        'sticky top-0 z-20 border-b-1 border-border-default bg-bg-brand',
        // 홈은 맨 위 구역이 흰색이다
        pathname === '/' && 'bg-bg-surface',
        isMenuOpen && 'max-md:bg-bg-surface',
      )}
    >
      <PageContainer
        width={1600}
        bgClassName="px-20 py-0 md:py-0"
        className="flex h-64 items-center justify-between md:h-88"
      >
        <Link href="/" className="shrink-0">
          <Logo brand="team-one" />
        </Link>
        <nav className="hidden md:block">
          <ul className="flex gap-48 text-16 leading-[24px]">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={pathname === link.href ? 'page' : undefined}
                  className={LINK_CLASS}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={GITHUB_URL} target="_blank" rel="noreferrer" className={LINK_CLASS}>
                GitHub<span className="sr-only"> (새 탭)</span>
              </a>
            </li>
          </ul>
        </nav>
        <button
          type="button"
          aria-label={isMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpenedAt(isMenuOpen ? null : pathname)}
          className="-mr-8 flex size-44 items-center justify-center text-text-primary md:hidden"
        >
          <Icon type={isMenuOpen ? 'close' : 'menu'} className="size-28" />
        </button>
      </PageContainer>
      <nav
        id="mobile-menu"
        hidden={!isMenuOpen}
        className="absolute inset-x-0 top-[calc(100%+1px)] h-[calc(100dvh-65px)] overflow-y-auto bg-bg-surface px-20 pt-32 md:hidden"
      >
        <ul className="divide-y-1 divide-border-brand-subtle text-22 leading-[34px]">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={closeMenu}
                aria-current={pathname === link.href ? 'page' : undefined}
                className={cn(LINK_CLASS, 'block py-20')}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              onClick={closeMenu}
              className={cn(LINK_CLASS, 'flex items-center justify-between py-20')}
            >
              GitHub
              <span className="text-14 leading-[24px] font-normal text-text-secondary">새 탭</span>
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
};

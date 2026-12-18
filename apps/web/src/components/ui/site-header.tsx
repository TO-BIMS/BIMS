'use client';

import { Logo } from '@repo/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { HeaderAccount } from './header-account';

// SPEC: WEB-00 "과정"은 메인 부트캠프 목록 영역, "문의"는 /contact (2026-12-18 PM 결정, #213)
const NAV_LINKS = [
  { href: '/#courses', label: '과정' },
  { href: '/interviews', label: '후기' },
  { href: '/news', label: '뉴스' },
  { href: '/board', label: '커뮤니티' },
  { href: '/contact', label: '문의' },
];

const LINK_CLASS =
  'block px-14 py-8 text-15 leading-[22px] font-medium text-text-body hover:text-text-primary';

/** web 공통 헤더 (WEB-00). 모바일은 햄버거 버튼으로 메뉴를 펼친다 */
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
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isMenuOpen]);

  return (
    <header className="border-b-1 border-border-divider bg-bg-surface">
      <div className="mx-auto flex h-60 w-full max-w-1200 items-center justify-between gap-16 px-20 md:h-72">
        <Link href="/">
          <Logo />
        </Link>
        <nav className="hidden md:block">
          <ul className="flex">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={LINK_CLASS}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-8">
          <HeaderAccount />
          <button
            type="button"
            aria-label={isMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpenedAt(isMenuOpen ? null : pathname)}
            className="flex size-40 items-center justify-center text-text-primary md:hidden"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-24" fill="none">
              <path
                d={isMenuOpen ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
      {isMenuOpen && (
        <nav id="mobile-menu" className="border-t-1 border-border-divider px-6 py-8 md:hidden">
          <ul>
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={closeMenu} className={LINK_CLASS}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
};

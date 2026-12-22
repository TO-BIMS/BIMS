'use client';

import { Icon, Logo } from '@repo/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { HeaderAccount } from './header-account';

// SPEC: WEB-00 COURSE는 메인 부트캠프 목록 영역, CONTACT는 /contact (2026-12-18 PM 결정, #213). 메뉴 이름은 영어 (2026-12-23 PM 결정)
const NAV_LINKS = [
  { href: '/#courses', label: 'COURSE' },
  { href: '/interviews', label: 'INTERVIEW' },
  { href: '/news', label: 'NEWS' },
  { href: '/board', label: 'COMMUNITY' },
  { href: '/contact', label: 'CONTACT' },
];

const LINK_CLASS =
  'block px-14 py-8 text-15 leading-[22px] font-medium text-text-body hover:text-text-primary min-[1024px]:text-16 min-[1024px]:leading-[24px]';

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
    <header className="border-b-1 border-border-divider bg-bg-surface px-16 md:px-20">
      <div className="mx-auto flex h-60 w-full max-w-1200 items-center justify-between gap-16 md:h-72">
        <Link href="/" className="shrink-0">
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
        <div className="flex min-w-0 items-center gap-8">
          <HeaderAccount />
          <button
            type="button"
            aria-label={isMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpenedAt(isMenuOpen ? null : pathname)}
            className="flex size-40 items-center justify-center text-text-primary md:hidden"
          >
            <Icon type={isMenuOpen ? 'close' : 'menu'} className="size-24" />
          </button>
        </div>
      </div>
      {isMenuOpen && (
        <nav
          id="mobile-menu"
          // 113 = 고정된 데모 배너 52 + 헤더 61. 화면보다 길면 메뉴 안에서 스크롤한다
          className="-mx-16 max-h-[calc(100dvh-113px)] overflow-y-auto border-t-1 border-border-divider px-2 py-8 md:hidden"
        >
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

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useCurrentUser } from '@/hooks/auth';

import { ProfileImage } from './profile-image';

/** 헤더 오른쪽: 로그인 전 [로그인], 로그인 후 프로필·닉네임(→ /mypage). 로그아웃은 마이페이지에 있다 */
export const HeaderAccount = () => {
  const { user, isPending } = useCurrentUser();
  const pathname = usePathname();

  // 루트 layout이 서버에서 채워 두므로 첫 화면에서는 거의 오지 않는다
  if (isPending) return null;

  if (!user) {
    // 로그인 뒤 지금 페이지로 돌아온다(로그인·회원가입 화면에서는 홈으로)
    const isAuthPage = pathname === '/login' || pathname === '/signup';
    const loginHref =
      pathname === '/' || isAuthPage ? '/login' : `/login?returnTo=${encodeURIComponent(pathname)}`;
    return (
      <Link
        href={loginHref}
        className="rounded-[10px] border-1 border-border-default bg-bg-surface px-16 py-8 text-14 leading-[20px] font-bold text-text-primary hover:bg-bg-subtle"
      >
        로그인
      </Link>
    );
  }

  return (
    <Link href="/mypage" className="flex min-w-0 items-center gap-8">
      <ProfileImage
        nickname={user.nickname}
        image={user.image}
        className="size-30 shrink-0 text-13"
      />
      {/* 모바일은 프로필 원만 보이고, 스크린리더는 닉네임을 읽는다 */}
      <span className="sr-only text-15 leading-[22px] font-bold text-text-primary md:not-sr-only md:truncate">
        {user.nickname}
      </span>
    </Link>
  );
};

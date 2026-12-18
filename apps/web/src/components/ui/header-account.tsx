'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useCurrentUser, useSignOut } from '@/hooks/auth';

const BUTTON_CLASS =
  'rounded-[10px] border-1 border-border-default bg-bg-surface px-16 py-8 text-14 leading-[20px] font-bold text-text-primary hover:bg-bg-subtle disabled:opacity-50';

/** 헤더 오른쪽: 로그인 전 [로그인], 로그인 후 프로필·닉네임(→ /mypage)과 [로그아웃] */
export const HeaderAccount = () => {
  const { user, isPending } = useCurrentUser();
  const signOut = useSignOut();
  const pathname = usePathname();

  // 루트 layout이 서버에서 채워 두므로 첫 화면에서는 거의 오지 않는다
  if (isPending) return null;

  if (!user) {
    // 로그인 뒤 지금 페이지로 돌아온다(로그인·회원가입 화면에서는 홈으로)
    const isAuthPage = pathname === '/login' || pathname === '/signup';
    const loginHref =
      pathname === '/' || isAuthPage ? '/login' : `/login?returnTo=${encodeURIComponent(pathname)}`;
    return (
      <Link href={loginHref} className={BUTTON_CLASS}>
        로그인
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-12">
      <Link href="/mypage" className="flex items-center gap-8">
        {user.image ? (
          // next/image는 R2 주소를 remotePatterns에 등록해야 해서(앱 설정) 일반 img로 그린다
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="size-30 rounded-full object-cover" />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-30 items-center justify-center rounded-full bg-track-fe text-13 font-bold text-text-primary"
          >
            {user.nickname.slice(0, 1)}
          </span>
        )}
        {/* 모바일은 프로필 원만 보이고, 스크린리더는 닉네임을 읽는다 */}
        <span className="sr-only text-15 leading-[22px] font-bold text-text-primary md:not-sr-only">
          {user.nickname}
        </span>
      </Link>
      <button
        type="button"
        disabled={signOut.isPending}
        onClick={() =>
          signOut.mutate(undefined, {
            // 로그인 때 받은 캐시가 남지 않게 router 이동이 아니라 홈을 새로 연다
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            onSuccess: () => window.location.assign('/'),
          })
        }
        className={BUTTON_CLASS}
      >
        로그아웃
      </button>
    </div>
  );
};

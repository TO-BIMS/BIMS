import { buttonVariants, Logo } from '@repo/ui';
import Link from 'next/link';

type QrHeaderProps = {
  /** 로그인하지 않았으면 undefined */
  nickname?: string;
  webBaseUrl: string;
  loginUrl: string | null;
};

/** QR-01 헤더: 로고, "QR 출결", 닉네임(→ 홈페이지 마이페이지) 또는 로그인 */
export const QrHeader = ({ nickname, webBaseUrl, loginUrl }: QrHeaderProps) => (
  <header className="border-b-1 border-border-divider bg-bg-surface px-16 md:px-20">
    <div className="mx-auto flex h-60 w-full max-w-1200 items-center justify-between gap-16 md:h-72">
      <div className="flex shrink-0 items-center gap-10 md:gap-20">
        <Link href="/">
          <Logo />
        </Link>
        <span className="rounded-sm bg-bg-brand px-9 py-3 text-12 leading-[18px] font-bold text-text-link">
          QR 출결
        </span>
      </div>
      {nickname ? (
        <a href={`${webBaseUrl}/mypage`} className="flex min-w-0 items-center gap-8">
          <span
            aria-hidden="true"
            className="flex size-32 shrink-0 items-center justify-center rounded-full bg-track-fe text-13 font-bold text-text-primary"
          >
            {nickname.slice(0, 1)}
          </span>
          <span className="truncate text-15 leading-[22px] font-bold text-text-primary">
            {nickname}
          </span>
        </a>
      ) : (
        loginUrl && (
          <a href={loginUrl} className={buttonVariants({ variant: 'outline', size: 'md' })}>
            로그인
          </a>
        )
      )}
    </div>
  </header>
);

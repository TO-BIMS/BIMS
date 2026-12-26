'use client';

import { Badge, Button, FieldError } from '@repo/ui';

import { useAdminMe } from '@/hooks/admin-users';
import { useSignOut } from '@/hooks/auth';
import { getLoginErrorMessage } from '@/lib/utils/auth';

/** ADM-00 상단 바: 역할, 이름, 로그아웃 */
export const AdminTopbar = () => {
  const { data: me } = useAdminMe();
  const signOut = useSignOut();

  // 로그인 때 받은 캐시가 남지 않게 로그인 화면을 새로 연다
  const handleSignOut = () =>
    signOut.mutate(undefined, { onSuccess: () => window.location.assign('/login') });

  return (
    <header className="sticky top-0 z-20 border-b-1 border-border-default bg-bg-surface px-32">
      {/* 본문(PageContainer admin)과 같은 최대 너비 */}
      <div className="mx-auto flex h-64 max-w-1200 items-center justify-end gap-16">
        <FieldError message={signOut.error ? getLoginErrorMessage(signOut.error) : undefined} />
        {me && (
          <>
            <Badge tone="brand">{me.role}</Badge>
            <div className="flex items-center gap-8 text-14 leading-[20px] font-bold text-text-primary">
              <span
                aria-hidden
                className="flex size-32 items-center justify-center rounded-full bg-action-dark text-13 text-text-inverse"
              >
                {me.name.charAt(0)}
              </span>
              {me.name}
            </div>
          </>
        )}
        <Button variant="outline" disabled={signOut.isPending} onClick={handleSignOut}>
          {signOut.isPending ? '로그아웃 중…' : '로그아웃'}
        </Button>
      </div>
    </header>
  );
};

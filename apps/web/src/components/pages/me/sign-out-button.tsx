'use client';

import { Button, FieldError } from '@repo/ui';

import { useSignOut } from '@/hooks/auth';
import { getAuthErrorMessage } from '@/lib/utils/auth';

export const SignOutButton = () => {
  const signOut = useSignOut();

  const handleClick = () =>
    signOut.mutate(undefined, {
      // 로그인 때 받은 캐시가 남지 않게 router 이동이 아니라 홈을 새로 연다
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      onSuccess: () => window.location.assign('/'),
    });

  return (
    <div className="flex flex-col items-start gap-8">
      <Button variant="outline" disabled={signOut.isPending} onClick={handleClick}>
        {signOut.isPending ? '로그아웃 중…' : '로그아웃'}
      </Button>
      <FieldError message={signOut.error ? getAuthErrorMessage(signOut.error) : undefined} />
    </div>
  );
};

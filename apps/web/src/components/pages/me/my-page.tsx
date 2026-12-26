'use client';

import { CohortBadge, useModal } from '@repo/ui';
import { useEffect } from 'react';

import { ErrorState, PageHeading } from '@/components/ui';
import { useCurrentUser } from '@/hooks/auth';
import { useWithdraw } from '@/hooks/me';

import { NicknameForm } from './nickname-form';
import { ProfileImageEditor } from './profile-image-editor';
import { SignOutButton } from './sign-out-button';
import { WithdrawDone } from './withdraw-done';
import { WithdrawModal } from './withdraw-modal';

/** WEB-13 마이페이지, WEB-14 회원 탈퇴 */
export const MyPage = () => {
  const { user, isPending, error, refetch } = useCurrentUser();
  // 요청 중에 모달을 닫아도 완료 화면이 나오게 모달이 아니라 여기에 둔다
  const withdraw = useWithdraw();
  const withdrawModal = useModal((close) => (
    <WithdrawModal isPending={withdraw.isPending} onClose={close} onSubmit={withdraw.mutateAsync} />
  ));

  // 탈퇴에 성공하면 회원 정보가 먼저 비워진다. 그때는 로그인으로 보내지 않는다
  const isExpired = !user && !isPending && !error && !withdraw.isPending && !withdraw.isSuccess;
  useEffect(() => {
    // 헤더의 회원 정보까지 새로 받도록 페이지를 새로 연다
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (isExpired) window.location.assign('/login?returnTo=/mypage');
  }, [isExpired]);

  if (withdraw.isSuccess) return <WithdrawDone />;
  // 조회 실패를 세션 만료로 보면 로그인 화면과 여기를 계속 오간다
  if (!user && error) return <ErrorState message={error.message} onRetry={() => refetch()} />;
  if (!user) return null;

  return (
    <>
      <PageHeading label="MY PAGE" title="마이페이지" />
      <div className="mt-24 flex flex-col gap-24 rounded-[20px] border-1 border-border-default bg-bg-surface p-20 md:mt-32 md:flex-row md:gap-40 md:p-40">
        <ProfileImageEditor nickname={user.nickname} image={user.image} />
        <div className="flex min-w-0 flex-1 flex-col gap-24 md:gap-28">
          <NicknameForm nickname={user.nickname} />
          <div>
            <h2 className="text-15 leading-[22px] font-bold text-text-primary">이메일</h2>
            <p className="mt-8 text-15 leading-[22px] break-all text-text-body">{user.email}</p>
          </div>
          {user.badges.length > 0 && (
            <div>
              <h2 className="text-15 leading-[22px] font-bold text-text-primary">참여 기수</h2>
              <div className="mt-8 flex flex-wrap gap-8">
                {user.badges.map((badge) => (
                  <CohortBadge key={badge} badge={badge} />
                ))}
              </div>
              <p className="mt-8 text-13 leading-[18px] text-text-secondary">
                합격 메일의 초대 링크에서 수강을 확정한 기수입니다.
              </p>
            </div>
          )}
          <SignOutButton />
          {!user.isDemo && (
            <div className="flex flex-col items-start gap-4 border-t-1 border-border-divider pt-20 text-text-secondary md:flex-row md:items-center md:justify-between">
              <p className="text-14 leading-[20px]">
                탈퇴하면 글·댓글은 &apos;탈퇴한 사용자&apos;로 남습니다.
              </p>
              <button
                type="button"
                onClick={withdrawModal.open}
                className="text-15 leading-[22px] font-bold hover:underline"
              >
                회원 탈퇴
              </button>
            </div>
          )}
        </div>
      </div>
      {withdrawModal.modal}
    </>
  );
};

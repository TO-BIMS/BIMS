'use client';

import { Button, useModal } from '@repo/ui';

import { BanModal } from '@/components/ui';
import type { AdminBoardAuthor } from '@/lib/schema/board';

export const AuthorBanButton = ({ author }: { author: AdminBoardAuthor }) => {
  const { open, modal } = useModal((close) => (
    <BanModal memberId={author.userId ?? ''} nickname={author.nickname ?? ''} onClose={close} />
  ));

  // 탈퇴했거나 이미 밴 중인 작성자는 밴할 수 없다. 탈퇴면 userId와 status가 모두 null이다
  if (author.status !== 'ACTIVE') return null;

  return (
    <>
      <Button variant="dangerOutline" onClick={open}>
        작성자 밴
      </Button>
      {modal}
    </>
  );
};

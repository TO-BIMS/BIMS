'use client';

import { Button, useModal, type FormDrafts } from '@repo/ui';
import { useState } from 'react';

import { BanModal } from '@/components/ui';
import { useAdminMe } from '@/hooks/admin-users';
import type { AdminBoardAuthor } from '@/lib/schema/board';

export const AuthorBanButton = ({ author }: { author: AdminBoardAuthor }) => {
  const { data: me } = useAdminMe();
  const drafts = useState<FormDrafts>({});
  const { open, modal } = useModal((close) => (
    <BanModal
      memberId={author.userId ?? ''}
      nickname={author.nickname ?? ''}
      drafts={drafts}
      onClose={close}
    />
  ));

  // 탈퇴했거나 이미 밴 중인 작성자는 밴할 수 없다. 밴 API가 MEMBERS 권한을 확인한다 (21번)
  const canBan = author.status === 'ACTIVE' && me?.permissions.includes('MEMBERS');

  return (
    <>
      {canBan && (
        <Button variant="dangerOutline" onClick={open}>
          회원 차단
        </Button>
      )}
      {/* 다른 관리자가 먼저 밴해 버튼이 사라져도 안내 문구가 남도록 모달은 그대로 둔다 */}
      {modal}
    </>
  );
};

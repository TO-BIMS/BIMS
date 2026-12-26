'use client';

import { Pagination, useModal, type FormDrafts } from '@repo/ui';
import Link from 'next/link';
import { useState } from 'react';

import { BanModal, ErrorState } from '@/components/ui';
import { useMembers } from '@/hooks/members';
import type { MemberListItem, MemberListQuery } from '@/lib/schema/members';
import { createMemberHref } from '@/lib/utils/members';
import { redirectToLastPage } from '@/lib/utils/pagination';

import { MemberEmpty } from './member-empty';
import { MemberTable } from './member-table';
import { MemberUnbanModal } from './member-unban-modal';

export const MembersView = ({ query }: { query: MemberListQuery }) => {
  const { data, isPending, isLoadingError, error, refetch } = useMembers(query);
  // 실패한 뒤 새로 받은 상태로 모달이 바뀌지 않도록 버튼을 누른 때의 회원을 그대로 쓴다
  const [selected, setSelected] = useState<MemberListItem | null>(null);
  const drafts = useState<FormDrafts>({});
  // 회원이 목록에서 빠져도 안내 문구가 남도록 모달을 표의 줄이 아니라 여기에 둔다
  const { open, modal } = useModal((close) => {
    if (!selected) return null;
    if (selected.status === 'BANNED') return <MemberUnbanModal member={selected} onClose={close} />;
    return (
      <BanModal
        memberId={selected.id}
        nickname={selected.nickname}
        drafts={drafts}
        onClose={close}
      />
    );
  });

  if (isPending) return <p className="text-15 text-text-secondary">회원을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const getHref = (page: number) => createMemberHref(query, 'page', String(page));
  // 모달이 열려 있으면 안내 문구가 남도록 닫힌 뒤에 옮긴다
  if (!modal) redirectToLastPage(data.page, getHref);

  const handleManage = (member: MemberListItem) => {
    setSelected(member);
    open();
  };
  const isFiltered = Boolean(query.status) || Boolean(query.q);

  return (
    <>
      {data.data.length === 0 ? (
        <MemberEmpty isFiltered={isFiltered} />
      ) : (
        <div className="flex flex-col gap-20">
          <MemberTable members={data.data} onManage={handleManage} />
          <Pagination
            linkComponent={Link}
            currentPage={data.page.page}
            totalPages={data.page.totalPages}
            getHref={getHref}
          />
        </div>
      )}
      {modal}
    </>
  );
};

'use client';

import { Notice, type NoticeProps } from '@repo/ui';
import { useState } from 'react';

import { ErrorState, ListTable } from '@/components/ui';
import { useAdminUsers } from '@/hooks/admin-users';

import { AdminUserRow } from './admin-user-row';

export const AdminUsersView = () => {
  const { data, isPending, isLoadingError, error, refetch } = useAdminUsers();
  const [notice, setNotice] = useState<NoticeProps>();

  if (isPending) {
    return <p className="text-15 text-text-secondary">관리자 계정을 불러오는 중입니다…</p>;
  }
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  return (
    <div>
      <div role="status">{notice && <Notice {...notice} className="mb-24" />}</div>
      <ListTable>
        <thead>
          <tr>
            <th className="w-[16%] py-12 pr-12">이름</th>
            <th className="px-12 py-12">이메일</th>
            <th className="w-120 px-12 py-12">역할</th>
            <th className="w-96 px-12 py-12">활성 상태</th>
            {/* 버튼 88 × 4 + 간격 8 × 3 + 좌우 여백 */}
            <th className="w-400 px-12 py-12">관리</th>
          </tr>
        </thead>
        <tbody>
          {data.map((user) => (
            <AdminUserRow key={user.id} user={user} onNotice={setNotice} />
          ))}
        </tbody>
      </ListTable>
    </div>
  );
};

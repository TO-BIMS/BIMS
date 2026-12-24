'use client';

import { Notice, type NoticeProps } from '@repo/ui';
import { useState } from 'react';

import { ErrorState } from '@/components/ui';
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
      <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
        <table className="w-full table-fixed text-left text-14 text-text-body">
          <thead className="bg-bg-subtle text-13 text-text-secondary">
            <tr>
              <th className="w-[16%] py-12 pr-12 pl-20">이름</th>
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
        </table>
      </div>
    </div>
  );
};

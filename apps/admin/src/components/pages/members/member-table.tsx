import { Button, CohortBadge } from '@repo/ui';

import type { MemberListItem } from '@/lib/schema/members';
import { formatDotDate, toKstDate } from '@/lib/utils/date';
import { formatBanUntil } from '@/lib/utils/members';

import { MemberStatusBadge } from './member-status-badge';

type MemberTableProps = {
  members: MemberListItem[];
  onManage: (member: MemberListItem) => void;
};

export const MemberTable = ({ members, onManage }: MemberTableProps) => (
  <div className="overflow-x-auto rounded-lg border-1 border-border-default bg-bg-surface">
    <table className="w-full min-w-1080 table-fixed text-left text-14 text-text-body">
      <thead className="bg-bg-subtle text-13 text-text-secondary">
        <tr>
          <th className="w-1/4 py-12 pr-12 pl-20">닉네임</th>
          <th className="w-1/4 px-12 py-12">이메일</th>
          <th className="px-12 py-12">기수</th>
          <th className="px-12 py-12">차단 일</th>
          <th className="px-12 py-12">차단 만료</th>
          <th className="px-12 py-12">상태</th>
          <th className="px-12 py-12">관리</th>
        </tr>
      </thead>
      <tbody>
        {members.map((member) => (
          <tr key={member.id} className="border-t border-border-divider">
            <td className="truncate py-12 pr-12 pl-20 font-bold text-text-primary">
              {member.nickname}
            </td>
            <td className="truncate px-12 py-12">{member.email}</td>
            <td className="px-12 py-12">
              <div className="flex flex-wrap gap-4">
                {member.badges.length > 0
                  ? member.badges.map((badge) => <CohortBadge key={badge} badge={badge} />)
                  : '-'}
              </div>
            </td>
            <td className="px-12 py-12">
              {member.ban ? formatDotDate(toKstDate(member.ban.bannedAt)) : '-'}
            </td>
            <td className="px-12 py-12">
              {member.ban ? formatBanUntil(member.ban.expiresAt) : '-'}
            </td>
            <td className="px-12 py-12">
              <MemberStatusBadge status={member.status} />
            </td>
            <td className="px-12 py-12">
              <Button variant="secondary" size="table" onClick={() => onManage(member)}>
                {member.status === 'ACTIVE' ? '회원 차단' : '차단 해제'}
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

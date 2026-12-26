import { Button, CohortBadge } from '@repo/ui';

import { ListTable } from '@/components/ui';
import type { MemberListItem } from '@/lib/schema/members';
import { formatDotDate, toKstDate } from '@/lib/utils/date';
import { formatBanUntil } from '@/lib/utils/members';

import { MemberStatusBadge } from './member-status-badge';

type MemberTableProps = {
  members: MemberListItem[];
  onManage: (member: MemberListItem) => void;
};

export const MemberTable = ({ members, onManage }: MemberTableProps) => (
  <ListTable>
    <thead>
      <tr>
        <th className="py-12 pr-12">닉네임</th>
        <th className="px-12 py-12">이메일</th>
        <th className="w-104 px-12 py-12">기수</th>
        <th className="w-104 px-12 py-12">차단 일</th>
        <th className="w-104 px-12 py-12">차단 만료</th>
        <th className="w-104 px-12 py-12">상태</th>
        <th className="w-112 py-12 pr-20 pl-12">관리</th>
      </tr>
    </thead>
    <tbody>
      {members.map((member) => (
        <tr key={member.id} className="border-t border-border-divider">
          <td className="truncate py-12 pr-12 font-bold text-text-primary">{member.nickname}</td>
          <td className="truncate px-12 py-12" title={member.email}>
            {member.email}
          </td>
          <td className="px-12 py-12">
            <div className="flex flex-wrap gap-4">
              {member.badges.length > 0
                ? member.badges.map((badge) => (
                    <CohortBadge key={badge} badge={badge} size="table" />
                  ))
                : '-'}
            </div>
          </td>
          <td className="px-12 py-12">
            {member.ban ? formatDotDate(toKstDate(member.ban.bannedAt)) : '-'}
          </td>
          <td className="px-12 py-12">{member.ban ? formatBanUntil(member.ban.expiresAt) : '-'}</td>
          <td className="px-12 py-12">
            <MemberStatusBadge status={member.status} />
          </td>
          <td className="py-12 pr-20 pl-12">
            <Button variant="secondary" size="table" onClick={() => onManage(member)}>
              {member.status === 'ACTIVE' ? '회원 차단' : '차단 해제'}
            </Button>
          </td>
        </tr>
      ))}
    </tbody>
  </ListTable>
);

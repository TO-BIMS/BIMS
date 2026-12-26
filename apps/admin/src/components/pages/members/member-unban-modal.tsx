'use client';

import { Button, ModalTemplate, Notice } from '@repo/ui';

import { ModalCancelButton } from '@/components/ui';
import { useUnbanMember } from '@/hooks/members';
import type { MemberListItem } from '@/lib/schema/members';
import { formatDotDate, toKstDate } from '@/lib/utils/date';
import { formatBanUntil } from '@/lib/utils/members';

type MemberUnbanModalProps = { member: MemberListItem; onClose: () => void };

export const MemberUnbanModal = ({ member, onClose }: MemberUnbanModalProps) => {
  const { mutate, isPending, error } = useUnbanMember(member.id);

  return (
    <ModalTemplate
      isPending={isPending}
      className="w-520"
      title="차단 해제"
      actions={
        <>
          <Button onClick={() => mutate(undefined, { onSuccess: onClose })} disabled={isPending}>
            {isPending ? '처리 중…' : '차단 해제'}
          </Button>
          <ModalCancelButton onClick={onClose} disabled={isPending} />
        </>
      }
    >
      {member.ban && (
        <dl className="grid grid-cols-[92px_1fr] gap-16 text-15 leading-[22px]">
          <dt className="text-text-secondary">닉네임</dt>
          <dd className="break-all text-text-primary">{member.nickname}</dd>
          <dt className="text-text-secondary">이메일</dt>
          <dd className="break-all text-text-primary">{member.email}</dd>
          <dt className="text-text-secondary">사유</dt>
          <dd className="min-w-0 wrap-break-word whitespace-pre-wrap text-text-primary">
            {member.ban.reason}
          </dd>
          <dt className="text-text-secondary">차단 일자</dt>
          <dd className="text-text-primary">{formatDotDate(toKstDate(member.ban.bannedAt))}</dd>
          <dt className="text-text-secondary">만료일</dt>
          <dd className="text-text-primary">{formatBanUntil(member.ban.expiresAt)}</dd>
        </dl>
      )}
      <p className="text-13 leading-[20px] text-text-secondary">
        차단을 해제하면 바로 커뮤니티 글 · 댓글을 쓸 수 있습니다.
      </p>
      {error && <Notice tone="error" title={error.message} />}
    </ModalTemplate>
  );
};

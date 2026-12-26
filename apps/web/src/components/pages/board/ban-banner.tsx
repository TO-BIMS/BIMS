'use client';

import { Notice } from '@repo/ui';

import { useCurrentUser } from '@/hooks/auth';
import { formatDate } from '@/lib/utils/date';

/** 밴된 회원에게 게시판 상단에 보여 주는 안내 (docs/specs/10 "밴") */
export const BanBanner = () => {
  const { user, isBanned } = useCurrentUser();

  if (!user || !isBanned) return null;

  // 만료일이 있으면 "YYYY-MM-DD까지"(KST), 없으면 "해제 시까지" (docs/specs/10 "밴")
  const period = user.ban?.expiresAt ? `${formatDate(user.ban.expiresAt)}까지` : '해제 시까지';
  // 하이픈 뒤에 줄바꿈 방지 문자(U+2060)를 넣어 날짜가 두 줄로 나뉘지 않게 한다
  const periodMessage = `${period.replaceAll('-', '-\u2060')} 이용이 제한됩니다.`;

  return (
    <Notice
      tone="error"
      title="커뮤니티 이용이 제한된 계정입니다."
      description={`글과 댓글을 작성할 수 없습니다. 문의는 이메일 또는 Discord로 해 주세요. ${periodMessage}`}
      className="mb-40"
    />
  );
};

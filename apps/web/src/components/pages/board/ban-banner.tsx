'use client';

import { useCurrentUser } from '@/hooks/auth';
import { formatDate } from '@/lib/utils/date';

/** 밴된 회원에게 게시판 상단에 보여 주는 안내 (docs/specs/10 "밴") */
export const BanBanner = () => {
  const { user, isBanned } = useCurrentUser();

  if (!user || !isBanned) return null;

  // 만료일이 있으면 "YYYY.MM.DD까지"(KST), 없으면 "해제 시까지" (docs/specs/10 "밴")
  const period = user.ban?.expiresAt ? `${formatDate(user.ban.expiresAt)}까지` : '해제 시까지';
  const periodMessage = `${period} 이용이 제한됩니다.`;

  return (
    <div
      role="alert"
      className="mb-24 rounded-lg border-1 border-red-200 bg-red-50 px-16 py-12 text-14 leading-[20px] text-red-800"
    >
      <p>
        커뮤니티 이용이 제한된 계정입니다. 글과 댓글을 작성할 수 없습니다. 문의는 이메일 또는
        Discord로 해주세요.
      </p>
      <p className="mt-4 font-semibold">{periodMessage}</p>
    </div>
  );
};

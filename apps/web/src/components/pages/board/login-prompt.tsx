import Link from 'next/link';

type LoginPromptProps = {
  message: string;
  /** 로그인 뒤 돌아올 주소 */
  redirectTo: string;
};

/** 비로그인 사용자에게 댓글 입력창 대신 보여 주는 로그인 안내 (WEB-08) */
export const LoginPrompt = ({ message, redirectTo }: LoginPromptProps) => (
  <div
    role="alert"
    className="flex flex-col gap-12 rounded-[12px] border-1 border-dashed border-[#B9BED0] bg-[#F6F7FB] px-24 py-20 sm:flex-row sm:items-center sm:justify-between"
  >
    <p className="text-15 leading-[22px] text-[#43465C]">{message}</p>
    <Link
      href={`/login?redirect=${encodeURIComponent(redirectTo)}`}
      className="inline-flex h-46 shrink-0 items-center justify-center rounded-[10px] bg-[#5B67F5] px-20 text-15 leading-[18px] font-bold text-white hover:bg-[#4A55E0]"
    >
      로그인
    </Link>
  </div>
);

import Link from 'next/link';

type LoginPromptProps = {
  message: string;
  /** 로그인 뒤 돌아올 주소 */
  redirectTo: string;
};

/** 비로그인 사용자에게 보여 주는 로그인 안내 (댓글 입력창 자리, 글쓰기 버튼을 눌렀을 때) */
export const LoginPrompt = ({ message, redirectTo }: LoginPromptProps) => (
  <div
    role="alert"
    className="flex flex-col items-center gap-12 rounded-lg bg-neutral-50 px-16 py-24 text-14 leading-[20px] text-neutral-600"
  >
    <p>{message}</p>
    <Link
      href={`/login?redirect=${encodeURIComponent(redirectTo)}`}
      className="rounded-md bg-neutral-900 px-16 py-8 font-medium text-white hover:bg-neutral-700"
    >
      로그인
    </Link>
  </div>
);

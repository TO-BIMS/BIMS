import Link from 'next/link';

const PostNotFound = () => (
  <div className="mx-auto w-full max-w-568 md:max-w-1200">
    <div className="flex flex-col items-center gap-12 py-80 text-center">
      <p className="text-36 leading-[40px] font-bold text-neutral-300">404</p>
      <p className="text-neutral-600">존재하지 않거나 볼 수 없는 게시글입니다.</p>
      <Link href="/board" className="text-14 leading-[20px] underline">
        목록으로
      </Link>
    </div>
  </div>
);

export default PostNotFound;

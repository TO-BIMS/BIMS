import { Button } from '@repo/ui';
import Link from 'next/link';

const HomePage = () => (
  <main className="flex min-h-screen flex-col items-center justify-center gap-24 p-24">
    <h1 className="text-32 font-bold">BIMS Web (T/O Camp)</h1>
    {/* 세팅 확인용: 개발자 도구에서 100px × 100px인지 확인 (400px이면 Tailwind px 설정이 안 불러와진 것) */}
    <div data-testid="px-check" className="h-100 w-100 bg-neutral-900" />
    <Button>@repo/ui Button</Button>
    <Link href="/board" className="text-16 underline">
      커뮤니티 바로 가기
    </Link>
  </main>
);

export default HomePage;

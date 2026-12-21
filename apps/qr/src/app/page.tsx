import { Button } from '@repo/ui';

// 본문 여백은 페이지가 준다 (frontend-guide "본문 여백", 2026-12-21 PM 결정)
const HomePage = () => (
  <div className="px-16 py-60 md:px-20 md:py-80">
    <div className="flex min-h-screen flex-col items-center justify-center gap-24 p-24">
      <h1 className="text-32 font-bold">BIMS QR 출결</h1>
      {/* 세팅 확인용: 개발자 도구에서 100px × 100px인지 확인 (400px이면 Tailwind px 설정이 안 불러와진 것) */}
      <div data-testid="px-check" className="h-100 w-100 bg-neutral-900" />
      <Button>@repo/ui Button</Button>
    </div>
  </div>
);

export default HomePage;

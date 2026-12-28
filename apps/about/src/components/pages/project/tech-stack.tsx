const STACKS = [
  {
    name: '프레임워크',
    tools: 'Next.js (App Router), TypeScript',
    text: '화면과 API를 함께 만들기, 타입으로 실수 방지',
  },
  {
    name: '스타일',
    tools: 'TailwindCSS, tailwind-merge, clsx, CVA',
    text: '클래스로 스타일 작성, 조건부 클래스, 컴포넌트 Variants',
  },
  {
    name: '상태 · 통신',
    tools: 'TanStack Query, Axios',
    text: '서버 데이터 캐싱, API 요청',
  },
  { name: '폼', tools: 'React Hook Form + Zod', text: '폼 입력과 검증' },
  { name: '에디터', tools: 'Tiptap', text: '게시판 글쓰기, 뉴스 · 인터뷰 작성' },
  { name: '차트', tools: 'Recharts', text: '기수 상세의 월별 출석률' },
  {
    name: '보고서 파일',
    tools: 'exceljs, @react-pdf/renderer',
    text: 'Excel · PDF 보고서 만들기',
  },
  { name: '드래그 앤 드롭', tools: 'dnd-kit', text: '배너 · 강사 순서 변경' },
  { name: '슬라이더', tools: 'swiper', text: '메인 배너 자동 넘김' },
  { name: '데이터', tools: 'MongoDB Atlas + Mongoose', text: '데이터 저장과 모델 정의' },
  { name: '인증', tools: 'Better Auth', text: '로그인 · 회원가입 · 세션' },
  { name: '파일', tools: 'Cloudflare R2', text: '이미지 · 포트폴리오 파일 저장' },
  {
    name: '이메일',
    tools: 'Resend + React Email',
    text: '인증번호 · 신청 완료 · 합격 · 불합격 · 합격 취소 · 문의 답변 메일',
  },
  { name: '운영', tools: 'GA4 + GTM, Sentry', text: '방문 분석, 에러 수집' },
  {
    name: '개발 도구',
    tools: 'MSW, Storybook, Vitest, Playwright',
    text: '가짜 API, 컴포넌트 카탈로그, 단위 · E2E 테스트',
  },
  {
    name: '협업 · 배포',
    tools: 'pnpm + Turborepo, GitHub Actions, Vercel',
    text: '모노레포 관리, 자동 검사 · 배포',
  },
];

/** 기술 스택 16줄 */
export const TechStack = () => (
  <ul className="divide-y-1 divide-border-brand-subtle">
    {STACKS.map((stack) => (
      <li
        key={stack.name}
        className="grid gap-2 py-16 text-14 leading-[24px] md:py-20 md:text-16 md:leading-[28px] min-[1280px]:grid-cols-[180px_minmax(0,460px)_minmax(0,1fr)] min-[1280px]:gap-0"
      >
        <h4 className="font-bold text-brand-periwinkle-500">{stack.name}</h4>
        <p className="text-16 leading-[26px] font-bold text-text-primary md:text-17 md:leading-[28px]">
          {stack.tools}
        </p>
        <p className="text-text-secondary">{stack.text}</p>
      </li>
    ))}
  </ul>
);

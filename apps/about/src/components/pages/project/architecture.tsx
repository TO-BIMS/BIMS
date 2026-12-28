import { Card } from '@/components/ui';

import { CardList } from './card-list';

const APPS = [
  { title: '사용자 홈페이지', text: 'apps/web' },
  { title: 'QR 출결', text: 'apps/qr' },
  { title: '관리자 시스템', text: 'apps/admin' },
  { title: '홍보 사이트 T/O', text: 'apps/about · DB 없음' },
];

const SERVICES = [
  { title: 'MongoDB Atlas', text: 'web · admin · qr이 같은 DB를 사용' },
  { title: 'Cloudflare R2', text: '이미지 · 포트폴리오 파일' },
  { title: 'Better Auth', text: 'web과 qr은 로그인 공유, admin은 분리' },
  { title: 'Resend', text: '메일 5종 발송' },
];

const LABEL_CLASS = 'font-bold text-text-primary';
const ARROW_CLASS =
  'text-center text-22 leading-[30px] font-bold text-brand-periwinkle-500 md:text-28 md:leading-[38px]';

/** 앱 구성과 데이터 흐름 */
export const Architecture = () => (
  <div className="flex flex-col gap-14 text-14 leading-[24px] text-text-secondary md:gap-20 md:text-16 md:leading-[28px]">
    <p className={LABEL_CLASS}>앱 (모노레포 한 곳에서 관리)</p>
    <CardList columns={4} size="compact" items={APPS} />
    <p aria-hidden="true" className={ARROW_CLASS}>
      ↓
    </p>
    <Card tone="brand" className="md:px-40 md:pt-40 md:pb-42 md:text-center">
      <h4 className="mb-6 font-ibm-plex text-18 leading-[28px] font-bold md:mb-10 md:text-26 md:leading-[38px]">
        Next.js App Router
      </h4>
      <p>
        web · admin · qr은 각 앱 안에 화면과 API(Route Handlers)를 함께 둡니다. about은 빌드 때
        만드는 정적 페이지입니다.
      </p>
    </Card>
    <p aria-hidden="true" className={ARROW_CLASS}>
      ↓
    </p>
    <p className={LABEL_CLASS}>데이터 · 외부 서비스</p>
    <CardList columns={4} size="compact" items={SERVICES} />
    <p className="mt-10 md:mt-24">데모 초기화: 24시간마다 예시 데이터로 되돌림</p>
  </div>
);

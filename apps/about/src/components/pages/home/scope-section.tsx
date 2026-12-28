import { PageContainer } from '@repo/ui';
import Link from 'next/link';

import type { Shot } from '@/components/ui';

import { ShotCard } from './shot-card';

const APPS: {
  title: string;
  text: string;
  href: string;
  shot: Shot;
  mobileShot: Shot;
  bleeds?: boolean;
}[] = [
  {
    title: '관리자 시스템 · BIMS',
    text: '과정, 신청, 수강생, 출결, 콘텐츠를 한곳에서 관리합니다. 홈페이지와 QR 출결이 모두 여기에 연결됩니다.',
    href: '/guide#tour-dashboard',
    shot: { screen: 'admin-dashboard', crop: [0, 0, 1071, 795] },
    mobileShot: { screen: 'admin-dashboard', crop: [268, 70, 699, 521] },
    bleeds: true,
  },
  {
    title: '사용자 홈페이지 · 데모 T/O Camp',
    text: '관리자가 등록한 과정과 뉴스가 그대로 홈페이지에 보입니다. 고객사의 이름과 로고, 디자인으로 바꿔 쓸 수 있습니다.',
    href: '/guide#tour-web-home',
    shot: { screen: 'web-home', crop: [0, 0, 1071, 795] },
    mobileShot: { screen: 'web-home-mobile', crop: [0, 0, 390, 330] },
    bleeds: true,
  },
  {
    title: 'QR 출결 · 데모',
    text: '수강생이 QR을 스캔하면 관리자 화면의 출결에 자동으로 반영됩니다. 출결 서비스와 연결해 쓰는 모습을 보여 주는 데모입니다.',
    href: '/guide#tour-qr',
    shot: { screen: 'qr-mobile', crop: [0, 0, 390, 569] },
    mobileShot: { screen: 'qr-mobile', crop: [0, 0, 390, 529] },
  },
];

/** 데모 앱 3개를 소개하고 튜토리얼의 해당 화면으로 보낸다 */
export const ScopeSection = () => (
  <PageContainer
    width={1600}
    bgClassName="bg-bg-surface px-20 md:pt-150 md:pb-160"
    className="break-keep"
  >
    <h2 className="font-ibm-plex text-30 leading-[40px] font-bold text-text-primary md:text-60 md:leading-[78px]">
      데모로 보는 <br className="md:hidden" />
      BIMS의 활용 범위
    </h2>
    <p className="mt-10 text-16 leading-[26px] text-text-secondary md:mt-12 md:text-20 md:leading-[32px]">
      BIMS 하나로 부트캠프 홈페이지와 출결 서비스까지 운영할 수 있습니다. 데모에서 직접 확인해
      보세요.
    </p>
    <ul className="mt-28 grid gap-20 md:mt-48 md:gap-28 min-[1280px]:grid-cols-[604fr_604fr_336fr]">
      {APPS.map(({ href, ...app }) => (
        <ShotCard key={app.title} {...app}>
          <Link
            href={href}
            aria-label={`${app.title}, 튜토리얼에서 보기`}
            className="text-14 leading-[24px] font-bold hover:underline md:text-16 md:leading-[28px]"
          >
            튜토리얼에서 보기 →
          </Link>
        </ShotCard>
      ))}
    </ul>
  </PageContainer>
);

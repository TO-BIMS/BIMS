import { PageContainer } from '@repo/ui';
import Link from 'next/link';

import { PILL_CLASS, Screenshot } from '@/components/ui';
import { GITHUB_URL } from '@/lib/constants';

/** 홈 맨 위. 홈페이지와 관리자 화면을 비스듬히 이어 하나로 보여 준다 */
export const HeroSection = () => (
  <PageContainer
    width={1600}
    bgClassName="bg-bg-surface px-20 pt-60 pb-80 md:px-40 md:pt-120 md:pb-120"
  >
    <div className="flex flex-col items-center text-center break-keep">
      <h1 className="font-ibm-plex text-32 leading-[44px] font-bold text-text-primary md:text-60 md:leading-[76px] min-[1280px]:text-80 min-[1280px]:leading-[100px] min-[1600px]:text-100 min-[1600px]:leading-[120px]">
        부트캠프 홈페이지와 운영을 <br className="max-md:hidden" />
        하나로 관리하는 BIMS
      </h1>
      <p className="mt-16 text-16 leading-[26px] text-text-secondary md:mt-32 md:text-22 md:leading-[34px]">
        콘텐츠 관리부터 신청 · 선발 · 수강생 · 출결 · 보고까지 한 번에
      </p>
      <div className="mt-22 flex gap-8 md:mt-32 md:gap-12">
        <Link href="/guide" className={PILL_CLASS.dark}>
          시작하기
        </Link>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" className={PILL_CLASS.light}>
          GitHub<span className="sr-only"> (새 탭)</span>
        </a>
      </div>
    </div>
    <div className="relative mt-46 aspect-[335/382] overflow-hidden rounded-[20px] border-1 border-border-brand-subtle bg-action-primary bg-clip-padding shadow-[0_4px_16px_rgb(0_0_41/0.08)] md:mt-82 md:aspect-[1840/700] md:rounded-[28px] min-[1880px]:-mx-120">
      <Screenshot
        eager
        shot={{ screen: 'web-home', crop: [0, 0, 1400, 899] }}
        mobileShot={{ screen: 'web-home-mobile', crop: [0, 0, 390, 661] }}
        className="absolute top-0 left-0 w-[67.2%] [clip-path:polygon(0_0,100%_0,49.2%_100%,0_100%)] md:w-[59.3%] md:[clip-path:polygon(0_0,100%_0,80.7%_100%,0_100%)]"
      />
      <Screenshot
        eager
        shot={{ screen: 'admin-dashboard-wide', crop: [0, 0, 1492, 1123] }}
        mobileShot={{ screen: 'admin-dashboard-wide', crop: [124, 20, 426, 764] }}
        className="absolute top-0 right-0 w-[63.6%] [clip-path:polygon(53.8%_0,100%_0,100%_100%,0_100%)] md:w-[50.6%] md:[clip-path:polygon(22.6%_0,100%_0,100%_100%,0_100%)]"
      />
    </div>
  </PageContainer>
);

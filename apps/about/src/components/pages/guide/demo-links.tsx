import { Card } from '@/components/ui';

import { DemoLink } from './demo-link';

/** 데모 앱 3개로 가는 카드. 주소 값이 없는 Preview에서는 글자만 보인다 */
export const DemoLinks = () => {
  const demos = [
    {
      title: '사용자 홈페이지',
      text: '데모 부트캠프 T/O Camp',
      href: process.env.APP_BASE_URL,
      tracksApply: true,
    },
    { title: '관리자 시스템', text: '운영진용 BIMS', href: process.env.ADMIN_BASE_URL },
    { title: 'QR 출결', text: '수강생용 출결 페이지', href: process.env.QR_BASE_URL },
  ];

  return (
    <div className="flex flex-col gap-20 md:gap-28">
      <ul className="grid gap-20 md:gap-28 min-[1280px]:grid-cols-3">
        {demos.map((demo) => (
          <li key={demo.title}>
            <Card className="flex h-full flex-col justify-between gap-16 md:flex-row md:items-center md:pr-36 md:pb-36 md:pl-40">
              <div className="flex flex-col gap-4 md:gap-6">
                <h2 className="font-ibm-plex text-18 leading-[28px] font-bold text-text-primary md:text-24 md:leading-[36px]">
                  {demo.title}
                </h2>
                <p>{demo.text}</p>
              </div>
              {demo.href ? (
                <DemoLink href={demo.href} title={demo.title} tracksApply={demo.tracksApply} />
              ) : (
                <span className="font-bold">데모 열기 ↗</span>
              )}
            </Card>
          </li>
        ))}
      </ul>
      <p className="text-14 leading-[24px] break-keep text-text-secondary md:text-16 md:leading-[28px]">
        로그인 정보는 이력서와 포트폴리오에 안내되어 있습니다.
      </p>
    </div>
  );
};

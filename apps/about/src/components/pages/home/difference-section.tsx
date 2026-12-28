import { PageContainer } from '@repo/ui';
import Image from 'next/image';

import { ScreenSwitch } from './screen-switch';
import { ShotCard } from './shot-card';

const VIEWPOINTS = [
  {
    title: '수강생에게',
    text: '따로 인증하지 않아도 뱃지가 붙고, 수료한 뒤에도 남아 내 글이 실제 경험임을 보여 줍니다.',
  },
  {
    title: '관리자에게',
    text: '뱃지를 직접 주거나 회수할 필요가 없고, 어느 기수의 수강생이 쓴 댓글인지 바로 알 수 있습니다.',
  },
];

const COMMENT_ALT = '닉네임 옆에 FE 16 뱃지가 붙은 커뮤니티 댓글';

/** BIMS의 차별점 4가지 */
export const DifferenceSection = () => (
  <PageContainer
    width={1600}
    bgClassName="bg-bg-brand px-20 pt-60 pb-60 md:pt-150 md:pb-40"
    className="break-keep"
  >
    <div className="flex flex-col items-center text-center">
      <h2 className="font-ibm-plex text-30 leading-[40px] font-bold text-text-primary md:text-60 md:leading-[78px]">
        BIMS의 차별점
      </h2>
      <h3 className="mt-12 font-ibm-plex text-22 leading-[32px] font-bold text-text-primary md:mt-18 md:text-38 md:leading-[52px]">
        홈페이지 관리와 부트캠프 <br className="md:hidden" />
        운영을 한곳에서
      </h3>
      <p className="mt-10 mb-14 text-16 leading-[26px] text-text-secondary md:mt-14 md:mb-40 md:text-20 md:leading-[32px]">
        기수를 한 번 등록하면 홈페이지의 모집 페이지와 관리자 시스템의 수업 관리가 함께
        만들어집니다. <br className="max-[1280px]:hidden" />
        같은 기수로 1:1로 이어져 정보가 어긋나지 않습니다.
      </p>
    </div>
    <ScreenSwitch />
    <ul className="mt-56 grid gap-20 md:mt-120 md:gap-28 min-[1280px]:grid-cols-[913fr_659fr]">
      <ShotCard
        title="신청 한 번으로 채워지는 수강생 명단"
        text="수강 신청으로 받은 정보가 수강 확정과 함께 수강생 명단에 등록되고, 출결과 보고서까지 이어집니다."
        shot={{ screen: 'admin-students', crop: [272, 276, 757, 292] }}
        mobileShot={{ screen: 'admin-students', crop: [272, 276, 566, 316] }}
        bleeds
      />
      <ShotCard
        title="신청부터 수강 확정까지 한 사이트에서"
        text="외부 신청 양식 없이 과정을 보고, 신청하고, 합격 후 수강을 확정합니다."
        shot={{ screen: 'web-apply-narrow', crop: [0, 16, 664, 394] }}
        mobileShot={{ screen: 'web-apply-narrow', crop: [30, 60, 548, 306] }}
      />
      <li className="grid gap-24 rounded-[20px] border-1 border-border-brand-subtle bg-brand-lavender-200 px-20 py-28 text-text-primary shadow-[0_4px_16px_rgb(0_0_41/0.08)] md:gap-40 md:rounded-[28px] md:p-56 min-[1280px]:col-span-2 min-[1280px]:grid-cols-[660fr_756fr] min-[1280px]:items-center min-[1280px]:gap-72">
        <div className="rounded-[20px] border-1 border-border-brand-subtle bg-bg-surface px-12 py-20 max-[1280px]:order-last md:p-40">
          <Image
            src="/assets/project/comment-badge-pc.webp"
            alt={COMMENT_ALT}
            width={1986}
            height={636}
            unoptimized
            className="hidden h-auto w-full md:block"
          />
          <Image
            src="/assets/project/comment-badge-mo.webp"
            alt={COMMENT_ALT}
            width={924}
            height={910}
            unoptimized
            className="h-auto w-full md:hidden"
          />
        </div>
        <div className="flex flex-col gap-10">
          <h3 className="font-ibm-plex text-18 leading-[28px] font-bold md:text-26 md:leading-[38px]">
            실제 수강생을 알아볼 수 있는 커뮤니티
          </h3>
          <p className="text-14 leading-[24px] md:text-16 md:leading-[28px]">
            수강을 확정한 회원은 글과 댓글의 닉네임 옆에 참여한 과정과 기수의 뱃지가 붙습니다.
          </p>
          <ul className="mt-10 grid gap-16 md:mt-14 md:grid-cols-2 md:gap-36">
            {VIEWPOINTS.map((viewpoint) => (
              <li
                key={viewpoint.title}
                className="flex flex-col gap-8 text-14 leading-[24px] md:gap-4 md:text-16 md:leading-[28px]"
              >
                <h4 className="font-bold">{viewpoint.title}</h4>
                <p>{viewpoint.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </li>
    </ul>
  </PageContainer>
);

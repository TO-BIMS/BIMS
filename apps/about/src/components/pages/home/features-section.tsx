import { PageContainer } from '@repo/ui';
import Link from 'next/link';

import { FEATURE_COUNTS } from '@/lib/constants';

const FEATURES = [
  {
    title: '자체 수강신청',
    text: '로그인 없이 신청하고, 기수에 따라 포트폴리오도 함께 제출합니다.',
    items: ['로그인 없이 신청', '포트폴리오 첨부', '기수마다 받을 항목 설정'],
  },
  {
    title: '신청 · 선발 관리',
    text: '승인하면 합격 메일과 초대 링크가 발송되고, 지원자가 수강을 확정합니다.',
    items: ['승인과 불합격 처리', '결과 메일 자동 발송', '초대 링크로 수강 확정'],
  },
  {
    title: '기수 · 수강생 관리',
    text: '기수마다 출석률과 진도, 과제 제출률을 한눈에 보고, 위험 신호가 있는 수강생을 바로 찾습니다.',
    items: ['출석률과 진도 확인', '위험 신호 수강생 표시', '과제와 팀 프로젝트 기록'],
  },
  {
    title: '홈페이지 콘텐츠 관리',
    text: '배너 · 뉴스 · 인터뷰를 관리자가 직접 올립니다.',
    items: ['배너 순서 변경', '뉴스와 인터뷰 작성', '게시 전 미리보기'],
  },
];

/** 핵심 기능 4가지와 전체 기능 개수 */
export const FeaturesSection = () => (
  <PageContainer
    width={1600}
    bgClassName="bg-bg-sidebar px-20 md:pt-150 md:pb-160"
    className="grid gap-28 break-keep text-text-inverse md:gap-60 min-[1280px]:grid-cols-[360px_minmax(0,1fr)] min-[1280px]:gap-0 min-[1600px]:grid-cols-[480px_minmax(0,1fr)]"
  >
    <div className="flex flex-col gap-12">
      <h2 className="font-ibm-plex text-24 leading-[36px] font-bold md:text-44 md:leading-[60px]">
        수강신청부터 <br className="max-md:hidden" />
        보고서까지,{' '}
        <span className="block leading-[96px] whitespace-nowrap md:leading-[150px]">
          <span className="text-80 md:text-128">{FEATURE_COUNTS.total}</span>
          <span className="text-28 md:text-48">개의 기능</span>
        </span>
      </h2>
      <ul className="text-16 leading-[26px] text-brand-lavender-200 md:text-20 md:leading-[32px]">
        <li>관리자 시스템 {FEATURE_COUNTS.admin}개</li>
        <li>사용자 홈페이지 {FEATURE_COUNTS.homepage}개</li>
        <li>QR 출결 {FEATURE_COUNTS.qr}개</li>
      </ul>
    </div>
    <div>
      <ol className="divide-y-1 divide-border-brand">
        {FEATURES.map((feature, index) => (
          <li
            key={feature.title}
            className="grid gap-8 py-28 first:pt-0 last:pb-0 md:grid-cols-[110px_minmax(0,1fr)_260px] md:gap-0 md:py-44"
          >
            <p
              aria-hidden="true"
              className="text-14 leading-[22px] font-bold text-brand-lavender-200 md:pt-10 md:text-17 md:leading-[26px]"
            >
              0{index + 1}
            </p>
            <div className="flex flex-col gap-8 md:gap-10 md:pr-60">
              <h3 className="font-ibm-plex text-22 leading-[32px] font-bold md:text-34 md:leading-[48px]">
                {feature.title}
              </h3>
              <p className="text-16 leading-[26px] text-brand-lavender-200 md:text-20 md:leading-[32px]">
                {feature.text}
              </p>
            </div>
            <ul className="flex flex-col gap-4 pt-8 text-14 leading-[24px] md:gap-8 md:text-16 md:leading-[28px]">
              {feature.items.map((item) => (
                <li key={item} className="flex items-center gap-12">
                  <span
                    aria-hidden="true"
                    className="size-6 shrink-0 rounded-full bg-brand-lavender-200"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <Link
        href="/guide#features"
        className="mt-28 inline-block text-16 leading-[28px] font-bold hover:underline md:mt-44 md:ml-110 md:text-18"
      >
        전체 기능 보기 →
      </Link>
    </div>
  </PageContainer>
);

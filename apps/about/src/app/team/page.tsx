import { cn, PageContainer } from '@repo/ui';
import type { Metadata } from 'next';

import { MemberSection } from '@/components/pages/team';
import { Card, PageHero } from '@/components/ui';
import { TEAM_MEMBERS } from '@/lib/constants';
import { createPageMetadata } from '@/lib/metadata';

export const generateMetadata = (): Metadata => createPageMetadata('팀 소개');

const SUMMARY = [
  {
    title: '팀의 정체성',
    text: '취업 TO, TEAM ONE, Team Orumi. 3가지 뜻을 이름에 담은 팀입니다.',
  },
  {
    title: '팀의 목표',
    text: '신청부터 승인, 출결, 보고까지 끊김 없이 이어지는 흐름을 완성합니다.',
  },
];

const TeamPage = () => (
  <>
    <PageHero
      title="팀 T/O 소개"
      description={
        <>
          이스트캠프 FE 16기 파이널 팀 프로젝트{' '}
          <span className="whitespace-nowrap">(2026-12-08 ~ 2026-12-30)</span>
        </>
      }
      bgClassName="md:pt-110"
    >
      <div className="grid gap-20 md:grid-cols-2 md:gap-28">
        {SUMMARY.map((item) => (
          <Card key={item.title} className="flex flex-col gap-6 md:gap-10">
            <h2 className="font-ibm-plex text-18 leading-[28px] font-bold text-text-primary md:text-24 md:leading-[36px]">
              {item.title}
            </h2>
            <p>{item.text}</p>
          </Card>
        ))}
      </div>
    </PageHero>
    {TEAM_MEMBERS.map((member, index) => (
      <PageContainer
        key={member.name}
        width={1600}
        bgClassName={cn('bg-bg-surface px-20 py-60 md:py-120', index % 2 === 1 && 'bg-bg-brand')}
      >
        <MemberSection member={member} />
      </PageContainer>
    ))}
  </>
);

export default TeamPage;

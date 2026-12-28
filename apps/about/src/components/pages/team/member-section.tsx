import { Icon } from '@repo/ui';
import Image from 'next/image';

import type { TEAM_MEMBERS } from '@/lib/constants';

type MemberSectionProps = { member: (typeof TEAM_MEMBERS)[number] };

const TITLE_CLASS =
  'text-16 leading-[26px] font-bold text-text-primary md:text-18 md:leading-[28px]';

/** 팀원 한 명의 사진, 자기소개, 맡은 일, 회고 (ABT-04) */
export const MemberSection = ({ member }: MemberSectionProps) => (
  <section className="flex flex-col gap-24 md:gap-40 min-[1280px]:flex-row min-[1280px]:items-start min-[1280px]:gap-80">
    <Image
      src={member.photo}
      alt={`${member.name} 프로필 사진`}
      width={1040}
      height={1300}
      unoptimized
      className="aspect-4/5 h-auto w-3/4 rounded-[20px] bg-brand-lavender-200 object-cover md:w-full md:max-w-420 md:shrink-0 md:rounded-[28px]"
    />
    <div className="flex min-w-0 flex-1 flex-col gap-24 text-14 leading-[24px] break-keep text-text-secondary md:gap-32 md:text-16 md:leading-[28px]">
      <div className="flex flex-col gap-2 md:gap-6">
        <div className="flex items-center gap-4 md:gap-10">
          <h2 className="font-ibm-plex text-30 leading-[40px] font-bold text-text-primary md:text-54 md:leading-[72px]">
            {member.name}
          </h2>
          <a
            href={member.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`${member.name} GitHub 프로필 (새 탭)`}
            className="p-8 text-text-primary hover:text-brand-periwinkle-500"
          >
            <Icon type="github" className="size-24 md:size-32" />
          </a>
        </div>
        <p className="font-bold text-brand-periwinkle-500 md:text-17">{member.role}</p>
      </div>
      <div className="flex flex-col gap-4 md:gap-8">
        <h3 className={TITLE_CLASS}>자기소개</h3>
        <p>{member.introduction}</p>
      </div>
      <div className="flex flex-col gap-4 md:gap-8">
        <h3 className={TITLE_CLASS}>맡은 일</h3>
        <div className="grid gap-12 md:grid-cols-3 md:gap-x-32 md:gap-y-20">
          {member.tasks.map((task) => (
            <div key={task.title} className="flex flex-col gap-2 md:gap-4">
              <h4 className="font-bold text-text-primary">{task.title}</h4>
              <ul>
                {task.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-4 md:gap-8">
        <h3 className={TITLE_CLASS}>회고</h3>
        <div className="flex flex-col gap-12 md:gap-16">
          {member.retrospective.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </div>
  </section>
);

import { cn } from '@repo/ui';

import type { CohortPage } from '@/lib/schema/courses';

import { SectionTitle } from './section-title';

type TemplateInstructorsProps = { instructors: CohortPage['instructors'] };

/** 사진·이름·경력이 든 통이미지. 1명은 16:9 전체 너비, 2명 이상은 3:4 카드 (04번 "강사 이미지") */
export const TemplateInstructors = ({ instructors }: TemplateInstructorsProps) => {
  if (instructors.length === 0) return null;

  const isSingle = instructors.length === 1;

  return (
    <section className="text-center">
      <SectionTitle eyebrow="INSTRUCTORS" title="이번 기수를 함께할 강사진" />
      <ul className="mt-20 flex flex-wrap justify-center gap-24 md:mt-36">
        {instructors.map(({ name, imageUrl }) => (
          <li key={imageUrl} className={cn('w-full', !isSingle && 'md:w-384')}>
            {/* 비율이 달라도 글자가 잘리지 않게 contain으로 여백을 둔다 (2026-12-21 PM 결정) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={`${name} 강사님의 프로필 이미지`}
              loading="lazy"
              className={cn(
                'w-full rounded-lg bg-bg-dark object-contain text-text-inverse',
                isSingle ? 'aspect-video' : 'aspect-3/4',
              )}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};

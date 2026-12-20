'use client';

import { InterviewCard } from '@/components/pages/interviews';
import { useLatestCmsPosts } from '@/hooks/cms';
import { HOME_INTERVIEW_COUNT } from '@/lib/constants';

import { HomeMoreLink } from './home-more-link';
import { HomeSectionTitle } from './home-section-title';

/** WEB-01 수강생 후기 최신 4개. 후기 목록 카드를 그대로 쓴다 */
export const HomeInterviews = () => {
  const { data: posts = [] } = useLatestCmsPosts('INTERVIEW', HOME_INTERVIEW_COUNT);

  return (
    <section>
      <HomeSectionTitle
        eyebrow="INTERVIEW"
        title="수강생 후기"
        action={<HomeMoreLink href="/interviews" />}
      />
      <ul className="mt-16 grid grid-cols-1 gap-28 md:grid-cols-4">
        {posts.map((post) => (
          <InterviewCard key={post.id} post={post} />
        ))}
      </ul>
    </section>
  );
};

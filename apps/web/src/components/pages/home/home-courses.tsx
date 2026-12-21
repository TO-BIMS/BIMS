'use client';

import { useCourses } from '@/hooks/courses';

import { HomeCourseCard } from './home-course-card';
import { HomeSectionTitle } from './home-section-title';

/** WEB-01 모집 중인 부트캠프. 헤더 "과정"이 /#courses로 온다 */
export const HomeCourses = () => {
  const { data: courses = [] } = useCourses();

  return (
    // 고정된 배너·헤더(모바일 113, PC 111) + 여백 20
    <section id="courses" className="scroll-mt-133 md:scroll-mt-131">
      <HomeSectionTitle eyebrow="BOOTCAMP" title="모집 중인 부트캠프" />
      <ul className="mt-20 grid grid-cols-1 gap-28 md:grid-cols-3">
        {courses.map((course) => (
          <HomeCourseCard key={course.id} course={course} />
        ))}
      </ul>
    </section>
  );
};

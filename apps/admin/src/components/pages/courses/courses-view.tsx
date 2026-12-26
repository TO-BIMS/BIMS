'use client';

import { EmptyState } from '@repo/ui';

import { ErrorState, ListTable } from '@/components/ui';
import { useCourses } from '@/hooks/courses';

import { CourseRow } from './course-row';

export const CoursesView = () => {
  const { data, isPending, isLoadingError, error, refetch } = useCourses();

  if (isPending) return <p className="text-15 text-text-secondary">과정을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;
  if (data.length === 0) return <EmptyState title="등록된 과정이 없습니다." />;

  return (
    <ListTable className="whitespace-nowrap [&>table]:table-auto">
      <thead>
        <tr>
          <th className="w-[30%] py-12 pr-12">과정 이름</th>
          <th className="w-[30%] px-12 py-12">과정 주소</th>
          <th className="w-[10%] px-12 py-12">기수 수</th>
          <th className="w-[10%] px-12 py-12">페이지 템플릿</th>
          <th className="w-[10%] px-12 py-12">공개 상태</th>
          <th className="w-[10%] py-12 pr-20 pl-12">관리</th>
        </tr>
      </thead>
      <tbody>
        {data.map((course) => (
          <CourseRow key={course.id} course={course} />
        ))}
      </tbody>
    </ListTable>
  );
};

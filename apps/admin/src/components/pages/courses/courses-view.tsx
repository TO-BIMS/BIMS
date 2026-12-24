'use client';

import { EmptyState, Notice } from '@repo/ui';
import { useState } from 'react';

import { ErrorState } from '@/components/ui';
import { useCourses } from '@/hooks/courses';

import { CourseRow } from './course-row';

export const CoursesView = () => {
  const { data, isPending, isLoadingError, error, refetch } = useCourses();
  const [errorMessage, setErrorMessage] = useState<string>();

  if (isPending) return <p className="text-15 text-text-secondary">과정을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;
  if (data.length === 0) return <EmptyState title="등록된 과정이 없습니다." />;

  return (
    <div>
      <div role="status">
        {errorMessage && <Notice tone="error" title={errorMessage} className="mb-24" />}
      </div>
      <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
        <table className="w-full table-fixed text-left text-14 text-text-body">
          <thead className="bg-bg-subtle text-13 text-text-secondary">
            <tr>
              <th className="py-12 pr-12 pl-20">과정 이름</th>
              <th className="px-12 py-12">기수 수</th>
              <th className="px-12 py-12">과정 주소</th>
              <th className="px-12 py-12">페이지 템플릿</th>
              <th className="px-12 py-12">공개 상태</th>
              {/* 버튼 80 × 2 + 간격 8 + 좌우 여백 */}
              <th className="w-200 py-12 pr-20 pl-12">관리</th>
            </tr>
          </thead>
          <tbody>
            {data.map((course) => (
              <CourseRow key={course.id} course={course} onError={setErrorMessage} />
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-24 text-13 leading-[18px] text-text-secondary">
        기수가 있는 과정은 삭제할 수 없어요. 비공개로 바꿔 주세요.
      </p>
    </div>
  );
};

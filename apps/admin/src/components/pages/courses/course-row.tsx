import { Badge, Button, buttonVariants } from '@repo/ui';
import Link from 'next/link';

import { useUpdateCourse } from '@/hooks/courses';
import type { AdminCourse } from '@/lib/schema/courses';

type CourseRowProps = { course: AdminCourse; onError: (message?: string) => void };

export const CourseRow = ({ course, onError }: CourseRowProps) => {
  const { mutate, isPending } = useUpdateCourse(course.id);

  // 되돌릴 수 있어 확인창 없이 바로 바꾼다
  const toggleVisible = () => {
    onError(undefined);
    mutate({ isVisible: !course.isVisible }, { onError: (error) => onError(error.message) });
  };

  return (
    <tr className="border-t border-border-divider">
      <td className="truncate py-12 pr-12 pl-20 font-bold text-text-primary" title={course.name}>
        {course.name}
      </td>
      <td className="px-12 py-12">{course.cohortCount}개</td>
      <td className="truncate px-12 py-12" title={`/courses/${course.slug}`}>
        /courses/{course.slug}
      </td>
      <td className="px-12 py-12">
        <Badge tone={course.templateKey} size="table">
          {course.templateKey.toUpperCase()} 템플릿
        </Badge>
      </td>
      <td className="px-12 py-12">
        <Badge tone={course.isVisible ? 'brand' : 'neutral'} size="table">
          {course.isVisible ? '공개' : '비공개'}
        </Badge>
      </td>
      <td className="py-12 pr-20 pl-12">
        <div className="flex gap-8">
          <Link
            href={`/courses/${course.id}/edit`}
            className={buttonVariants({ variant: 'secondary', size: 'table' })}
          >
            수정
          </Link>
          <Button variant="secondary" size="table" disabled={isPending} onClick={toggleVisible}>
            {course.isVisible ? '비공개 처리' : '공개로 전환'}
          </Button>
        </div>
      </td>
    </tr>
  );
};

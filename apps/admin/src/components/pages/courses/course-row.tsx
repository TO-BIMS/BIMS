import { Badge, buttonVariants } from '@repo/ui';
import Link from 'next/link';

import type { AdminCourse } from '@/lib/schema/courses';

export const CourseRow = ({ course }: { course: AdminCourse }) => (
  <tr className="border-t border-border-divider">
    <td className="max-w-0 truncate py-12 pr-12 font-bold text-text-primary" title={course.name}>
      {course.name}
    </td>
    <td className="max-w-0 truncate px-12 py-12" title={`/courses/${course.slug}`}>
      /courses/{course.slug}
    </td>
    <td className="px-12 py-12">{course.cohortCount}개</td>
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
      <Link
        href={`/courses/${course.id}/edit`}
        className={buttonVariants({ variant: 'secondary', size: 'table' })}
      >
        수정
      </Link>
    </td>
  </tr>
);

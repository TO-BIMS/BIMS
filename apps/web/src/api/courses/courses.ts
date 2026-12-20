import { axiosInstance } from '@/api/core';
import type { CourseCard } from '@/lib/schema/courses';

/** GET /api/courses (04번). 공개 과정만 order 순, 과정마다 대표 기수 */
export const getCourses = async (): Promise<CourseCard[]> => {
  const response = await axiosInstance.get<{ data: CourseCard[] }>('/courses');
  return response.data.data;
};

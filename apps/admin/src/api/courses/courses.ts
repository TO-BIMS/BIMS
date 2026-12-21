import { axiosInstance } from '@/api/core';
import type { AdminCourse } from '@/lib/schema/courses';

/** GET /api/courses (04번, order 순). 비공개 과정도 온다 */
export const getCourses = async (): Promise<AdminCourse[]> => {
  const response = await axiosInstance.get<{ data: AdminCourse[] }>('/courses');
  return response.data.data;
};

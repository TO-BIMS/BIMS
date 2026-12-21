import { axiosInstance } from '@/api/core';
import type { CohortPage, CourseCard, CourseDetail } from '@/lib/schema/courses';

/** GET /api/courses (04번). 공개 과정만 order 순, 과정마다 대표 기수 */
export const getCourses = async (): Promise<CourseCard[]> => {
  const response = await axiosInstance.get<{ data: CourseCard[] }>('/courses');
  return response.data.data;
};

/** GET /api/courses/[slug] (04번). 기수 선택 목록에 쓴다 */
export const getCourse = async (slug: string): Promise<CourseDetail> => {
  const response = await axiosInstance.get<{ data: CourseDetail }>(`/courses/${slug}`);
  return response.data.data;
};

/** GET /api/courses/[slug]/cohorts/[cohortNo] (04번). 기수 상세 템플릿 데이터 */
export const getCohortPage = async (slug: string, cohortNo: number): Promise<CohortPage> => {
  const response = await axiosInstance.get<{ data: CohortPage }>(
    `/courses/${slug}/cohorts/${cohortNo}`,
  );
  return response.data.data;
};

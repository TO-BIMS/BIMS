import type { Ok } from '@repo/db/schemas';

import { axiosInstance } from '@/api/core';
import type { AdminCourse, CreateCourseRequest, UpdateCourseRequest } from '@/lib/schema/courses';

/** GET /api/courses (04번, order 순). 비공개 과정도 온다 */
export const getCourses = async (): Promise<AdminCourse[]> => {
  const response = await axiosInstance.get<{ data: AdminCourse[] }>('/courses');
  return response.data.data;
};

export const createCourse = async (request: CreateCourseRequest): Promise<AdminCourse> => {
  const response = await axiosInstance.post<{ data: AdminCourse }>('/courses', request);
  return response.data.data;
};

export const updateCourse = async (
  id: string,
  request: UpdateCourseRequest,
): Promise<AdminCourse> => {
  const response = await axiosInstance.patch<{ data: AdminCourse }>(`/courses/${id}`, request);
  return response.data.data;
};

export const deleteCourse = async (id: string): Promise<Ok> => {
  const response = await axiosInstance.delete<{ data: Ok }>(`/courses/${id}`);
  return response.data.data;
};

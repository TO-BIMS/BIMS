import { axiosInstance } from '@/api/core';
import type {
  AdminStudentDetail,
  AdminStudentPage,
  StudentAttendance,
  StudentListQuery,
} from '@/lib/schema/students';

/** GET /api/students?cohortId=&status=&q=&page= (07번, 이름순) */
export const getStudents = async (query: StudentListQuery): Promise<AdminStudentPage> => {
  const response = await axiosInstance.get<AdminStudentPage>('/students', { params: query });
  return response.data;
};

export const getStudent = async (id: string): Promise<AdminStudentDetail> => {
  const response = await axiosInstance.get<{ data: AdminStudentDetail }>(`/students/${id}`);
  return response.data.data;
};

/** 출결 요약과 전체 출결 기록 한 쪽 */
export const getStudentAttendance = async (
  id: string,
  page: number,
): Promise<StudentAttendance> => {
  const response = await axiosInstance.get<{ data: StudentAttendance }>(
    `/students/${id}/attendance`,
    { params: { page } },
  );
  return response.data.data;
};

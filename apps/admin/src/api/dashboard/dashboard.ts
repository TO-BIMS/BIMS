import { axiosInstance } from '@/api/core';
import type {
  CohortsBlock,
  PendingBlock,
  StudentsBlock,
  SystemBlock,
  TodayBlock,
  WeekBlock,
} from '@/lib/schema/dashboard';

/** GET /api/dashboard/today (15번) */
export const getTodayBlock = async (): Promise<TodayBlock> => {
  const response = await axiosInstance.get<{ data: TodayBlock }>('/dashboard/today');
  return response.data.data;
};

/** GET /api/dashboard/pending (15번). manager는 submitted·reviewing이 null */
export const getPendingBlock = async (): Promise<PendingBlock> => {
  const response = await axiosInstance.get<{ data: PendingBlock }>('/dashboard/pending');
  return response.data.data;
};

/** GET /api/dashboard/cohorts (15번). 전체 관리자. manager에게는 진행 중 기수만 */
export const getCohortsBlock = async (): Promise<CohortsBlock> => {
  const response = await axiosInstance.get<{ data: CohortsBlock }>('/dashboard/cohorts');
  return response.data.data;
};

/** GET /api/dashboard/week (15번). 전체 관리자 */
export const getWeekBlock = async (): Promise<WeekBlock> => {
  const response = await axiosInstance.get<{ data: WeekBlock }>('/dashboard/week');
  return response.data.data;
};

/** GET /api/dashboard/students (15번). admin 이상 */
export const getStudentsBlock = async (): Promise<StudentsBlock> => {
  const response = await axiosInstance.get<{ data: StudentsBlock }>('/dashboard/students');
  return response.data.data;
};

/** GET /api/dashboard/system (15번). super_admin */
export const getSystemBlock = async (): Promise<SystemBlock> => {
  const response = await axiosInstance.get<{ data: SystemBlock }>('/dashboard/system');
  return response.data.data;
};

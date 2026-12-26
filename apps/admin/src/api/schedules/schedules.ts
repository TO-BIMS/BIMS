import { axiosInstance } from '@/api/core';
import type {
  CreateScheduleRequest,
  CreateScheduleResponse,
  DeleteScheduleResponse,
  Schedule,
  ScheduleListQuery,
  ScheduleScopeQuery,
  UpdateScheduleRequest,
  UpdateScheduleResponse,
} from '@/lib/schema/schedules';

/** GET /api/schedules (04번). cohortId가 없으면 주요 일정, 있으면 그 기수의 캘린더 */
export const getSchedules = async (query: ScheduleListQuery): Promise<Schedule[]> => {
  const response = await axiosInstance.get<{ data: Schedule[] }>('/schedules', { params: query });
  return response.data.data;
};

/** POST /api/schedules (04번). 반복이면 서버가 펼쳐 저장한다 */
export const createSchedule = async (
  request: CreateScheduleRequest,
): Promise<CreateScheduleResponse> => {
  const response = await axiosInstance.post<{ data: CreateScheduleResponse }>(
    '/schedules',
    request,
  );
  return response.data.data;
};

/** PATCH /api/schedules/[id]?scope=one|following (04번) */
export const updateSchedule = async (
  id: string,
  request: UpdateScheduleRequest,
  scope: ScheduleScopeQuery['scope'],
): Promise<UpdateScheduleResponse> => {
  const response = await axiosInstance.patch<{ data: UpdateScheduleResponse }>(
    `/schedules/${id}`,
    request,
    { params: { scope } },
  );
  return response.data.data;
};

/** DELETE /api/schedules/[id]?scope=one|following (04번). 출결이 있는 일정이 섞이면 409 */
export const deleteSchedule = async (
  id: string,
  scope: ScheduleScopeQuery['scope'],
): Promise<DeleteScheduleResponse> => {
  const response = await axiosInstance.delete<{ data: DeleteScheduleResponse }>(
    `/schedules/${id}`,
    { params: { scope } },
  );
  return response.data.data;
};

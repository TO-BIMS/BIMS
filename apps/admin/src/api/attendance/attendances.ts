import { axiosInstance } from '@/api/core';
import type {
  AttendanceOptions,
  ScheduleAttendance,
  UnconfirmedItem,
  UpdateAttendanceRequest,
} from '@/lib/schema/attendance';

/** GET /api/attendances/options (08번). 그 기수의 그날 수업 일정 */
export const getAttendanceOptions = async (
  cohortId: string,
  date: string,
): Promise<AttendanceOptions> => {
  const response = await axiosInstance.get<{ data: AttendanceOptions }>('/attendances/options', {
    params: { cohortId, date },
  });
  return response.data.data;
};

/** GET /api/attendances (08번). 수업 하나의 출결 현황 */
export const getScheduleAttendance = async (scheduleId: string): Promise<ScheduleAttendance> => {
  const response = await axiosInstance.get<{ data: ScheduleAttendance }>('/attendances', {
    params: { scheduleId },
  });
  return response.data.data;
};

/** GET /api/attendances/unconfirmed (08번). 모든 기수의 미확인 목록 */
export const getUnconfirmed = async (): Promise<UnconfirmedItem[]> => {
  const response = await axiosInstance.get<{ data: UnconfirmedItem[] }>('/attendances/unconfirmed');
  return response.data.data;
};

/** PUT /api/attendances (08번). 기록이 없으면 만들고 있으면 고친다 */
export const updateAttendance = async (request: UpdateAttendanceRequest): Promise<void> => {
  await axiosInstance.put('/attendances', request);
};

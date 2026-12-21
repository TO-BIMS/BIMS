export const attendanceKeys = {
  all: ['attendance'] as const,
  options: (cohortId: string, date: string) =>
    [...attendanceKeys.all, 'options', cohortId, date] as const,
  schedule: (scheduleId: string) => [...attendanceKeys.all, 'schedule', scheduleId] as const,
  unconfirmed: () => [...attendanceKeys.all, 'unconfirmed'] as const,
};

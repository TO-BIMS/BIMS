export const dashboardKeys = {
  all: ['dashboard'] as const,
  today: () => [...dashboardKeys.all, 'today'] as const,
  pending: () => [...dashboardKeys.all, 'pending'] as const,
  cohorts: () => [...dashboardKeys.all, 'cohorts'] as const,
  week: () => [...dashboardKeys.all, 'week'] as const,
  students: () => [...dashboardKeys.all, 'students'] as const,
  system: () => [...dashboardKeys.all, 'system'] as const,
};

export const cohortDetailKeys = {
  all: ['cohort-detail'] as const,
  monitor: (cohortId: string) => [...cohortDetailKeys.all, 'monitor', cohortId] as const,
  students: (cohortId: string) => [...cohortDetailKeys.all, 'students', cohortId] as const,
};

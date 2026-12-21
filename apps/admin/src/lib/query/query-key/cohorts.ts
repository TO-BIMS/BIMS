export const cohortKeys = {
  all: ['cohorts'] as const,
  list: () => [...cohortKeys.all, 'list'] as const,
};

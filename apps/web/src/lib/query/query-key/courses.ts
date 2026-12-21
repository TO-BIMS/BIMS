export const courseKeys = {
  all: ['courses'] as const,
  list: () => [...courseKeys.all, 'list'] as const,
  detail: (slug: string) => [...courseKeys.all, 'detail', slug] as const,
  cohort: (slug: string, cohortNo: number) =>
    [...courseKeys.all, 'detail', slug, 'cohorts', cohortNo] as const,
};

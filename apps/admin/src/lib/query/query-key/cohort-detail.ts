export const cohortDetailKeys = {
  all: ['cohort-detail'] as const,
  monitor: (cohortId: string) => [...cohortDetailKeys.all, 'monitor', cohortId] as const,
  students: (cohortId: string) => [...cohortDetailKeys.all, 'students', cohortId] as const,
  assignments: (cohortId: string) => [...cohortDetailKeys.all, 'assignments', cohortId] as const,
  submissions: (assignmentId: string) =>
    [...cohortDetailKeys.all, 'submissions', assignmentId] as const,
  teamProjects: (cohortId: string) => [...cohortDetailKeys.all, 'team-projects', cohortId] as const,
};

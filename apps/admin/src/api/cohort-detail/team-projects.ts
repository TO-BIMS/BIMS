import { axiosInstance } from '@/api/core';
import type {
  Team,
  TeamProject,
  TeamProjectRequest,
  TeamRequest,
} from '@/lib/schema/cohort-detail';

/** GET /api/cohorts/[id]/team-projects (19번). 차수 순, 팀 포함 */
export const getTeamProjects = async (cohortId: string): Promise<TeamProject[]> => {
  const response = await axiosInstance.get<{ data: TeamProject[] }>(
    `/cohorts/${cohortId}/team-projects`,
  );
  return response.data.data;
};

/** POST /api/cohorts/[id]/team-projects (19번). 차수는 서버가 매긴다 */
export const createTeamProject = async (
  cohortId: string,
  request: TeamProjectRequest,
): Promise<TeamProject> => {
  const response = await axiosInstance.post<{ data: TeamProject }>(
    `/cohorts/${cohortId}/team-projects`,
    request,
  );
  return response.data.data;
};

/** PATCH /api/team-projects/[id] (19번) */
export const updateTeamProject = async (
  id: string,
  request: TeamProjectRequest,
): Promise<TeamProject> => {
  const response = await axiosInstance.patch<{ data: TeamProject }>(
    `/team-projects/${id}`,
    request,
  );
  return response.data.data;
};

/** DELETE /api/team-projects/[id] (19번) */
export const deleteTeamProject = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/team-projects/${id}`);
};

/** POST /api/team-projects/[id]/teams (19번). 팀 번호는 서버가 매긴다 */
export const createTeam = async (teamProjectId: string, request: TeamRequest): Promise<Team> => {
  const response = await axiosInstance.post<{ data: Team }>(
    `/team-projects/${teamProjectId}/teams`,
    request,
  );
  return response.data.data;
};

/** PUT /api/team-projects/[id]/teams/[teamId] (19번). 전체 교체 */
export const updateTeam = async (
  teamProjectId: string,
  teamId: string,
  request: TeamRequest,
): Promise<Team> => {
  const response = await axiosInstance.put<{ data: Team }>(
    `/team-projects/${teamProjectId}/teams/${teamId}`,
    request,
  );
  return response.data.data;
};

/** DELETE /api/team-projects/[id]/teams/[teamId] (19번) */
export const deleteTeam = async (teamProjectId: string, teamId: string): Promise<void> => {
  await axiosInstance.delete(`/team-projects/${teamProjectId}/teams/${teamId}`);
};

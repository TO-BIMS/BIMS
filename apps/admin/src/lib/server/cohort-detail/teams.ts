import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { connectDB, Student, TeamProject, toObjectId } from '@repo/db';

import type { TeamRequest } from '@/lib/schema/cohort-detail';

import {
  findTeamProject,
  getProjectLabel,
  toTeams,
  type TeamProjectRecord,
  type TeamRecord,
} from './team-projects';

const ATTEMPT_MAX = 3;

const memberIds = (team: TeamRecord) => team.members.map(({ studentId }) => String(studentId));

/** 팀원: 이 기수의 수강생이고 다른 팀에 없어야 한다. 하차한 수강생은 이미 이 팀에 있을 때만 (19번) */
const checkMembers = async (
  project: TeamProjectRecord,
  members: TeamRequest['members'],
  current: TeamRecord | null,
) => {
  const students = await Student.find(
    { _id: { $in: members.map(({ studentId }) => studentId) }, cohortId: project.cohortId },
    { status: 1 },
  ).lean();
  const kept = current ? memberIds(current) : [];
  const allowed = students.filter(
    ({ _id, status }) => status !== 'DROPPED' || kept.includes(String(_id)),
  );
  if (allowed.length !== members.length) {
    throw apiErrors.validation({ members: '이 기수의 수강생만 배정할 수 있습니다.' });
  }
  const taken = project.teams.filter((team) => team !== current).flatMap(memberIds);
  if (students.some(({ _id }) => taken.includes(String(_id)))) {
    throw new ApiError(409, 'STUDENT_ALREADY_IN_TEAM', '이미 다른 팀에 배정된 수강생이 있습니다.');
  }
};

/** 확인한 뒤 바뀐 것이 없을 때만 저장한다. 번호가 겹치거나 팀원이 그사이 다른 팀에 들어갔으면 null */
const writeTeam = (projectId: string, team: TeamRecord, isNew: boolean) => {
  const studentIds = team.members.map(({ studentId }) => studentId);
  if (isNew) {
    return TeamProject.findOneAndUpdate(
      {
        _id: projectId,
        'teams.number': { $ne: team.number },
        'teams.members.studentId': { $nin: studentIds },
      },
      { $push: { teams: team } },
    ).lean();
  }
  return TeamProject.findOneAndUpdate(
    {
      _id: projectId,
      'teams._id': team._id,
      teams: {
        $not: {
          $elemMatch: { _id: { $ne: team._id }, 'members.studentId': { $in: studentIds } },
        },
      },
    },
    { $set: { 'teams.$[team]': team } },
    { arrayFilters: [{ 'team._id': team._id }] },
  ).lean();
};

/** 팀 추가(teamId 없음)와 수정(전체 교체). 동시에 저장해 겹치면 다시 확인한다(최대 3회) */
export const saveTeam = async (projectId: string, body: TeamRequest, teamId?: string) => {
  const mongoose = await connectDB();
  for (let attempt = 1; attempt <= ATTEMPT_MAX; attempt += 1) {
    const project = await findTeamProject(projectId);
    const current = teamId
      ? project.teams.find(({ _id }) => _id.equals(toObjectId(teamId)))
      : undefined;
    if (teamId && !current) throw apiErrors.notFound();
    await checkMembers(project, body.members, current ?? null);

    const team: TeamRecord = {
      ...body,
      _id: current?._id ?? new mongoose.Types.ObjectId(),
      number: current?.number ?? Math.max(0, ...project.teams.map(({ number }) => number)) + 1,
      members: body.members.map(({ studentId, role }) => ({
        studentId: toObjectId(studentId),
        role,
      })),
    };
    if (await writeTeam(projectId, team, !current)) {
      const [data] = await toTeams([team]);
      return { data: data!, label: await getProjectLabel(project) };
    }
  }
  throw new Error(`팀 저장이 ${ATTEMPT_MAX}번 겹쳤습니다.`);
};

export const deleteTeam = async (projectId: string, teamId: string) => {
  await connectDB();
  const project = await TeamProject.findOneAndUpdate(
    { _id: projectId, 'teams._id': teamId },
    { $pull: { teams: { _id: teamId } } },
  ).lean<TeamProjectRecord>();
  if (!project) throw apiErrors.notFound();
  return { label: await getProjectLabel(project) };
};

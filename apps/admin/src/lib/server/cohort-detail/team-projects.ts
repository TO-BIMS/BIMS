import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { connectDB, Student, TeamProject, type TeamProjectDoc } from '@repo/db';
import { kstDateToUtc, utcToKstDate } from '@repo/utils';

import type {
  Team,
  TeamProjectRequest,
  TeamProject as TeamProjectResponse,
  TeamRequest,
} from '@/lib/schema/cohort-detail';
import { findCohort } from '@/lib/server/cohorts';

import { insertNextRound } from './insert-next-round';

type ObjectId = TeamProjectDoc['cohortId'];
/** 저장된 팀. 시드처럼 선택 값이 없는 문서도 있다 */
export type TeamRecord = Partial<Omit<TeamRequest, 'members' | 'progress'>> & {
  _id: ObjectId;
  number: number;
  progress: number;
  members: { studentId: ObjectId; role: string }[];
};
export type TeamProjectRecord = Omit<TeamProjectDoc, 'teams'> & {
  _id: ObjectId;
  teams: TeamRecord[];
};

export const findTeamProject = async (id: string) => {
  await connectDB();
  const project = await TeamProject.findById(id).lean<TeamProjectRecord>();
  if (!project) throw apiErrors.notFound();
  return project;
};

/** 감사 로그 문구의 앞부분. 예: "FE 16기 2차 프로젝트" (20번) */
export const getProjectLabel = async ({ cohortId, round }: TeamProjectRecord) =>
  `${(await findCohort(String(cohortId))).name} ${round}차 프로젝트`;

/** 팀들 → 응답 모양, number 순. 배정 뒤 하차한 수강생은 dropped: true */
export const toTeams = async (teams: TeamRecord[]): Promise<Team[]> => {
  const students = await Student.find(
    { _id: { $in: teams.flatMap((team) => team.members.map((member) => member.studentId)) } },
    { name: 1, status: 1 },
  ).lean();
  const studentOf = new Map(students.map((student) => [String(student._id), student]));
  return [...teams]
    .sort((a, b) => a.number - b.number)
    .map((team) => ({
      id: String(team._id),
      number: team.number,
      name: team.name ?? null,
      projectName: team.projectName ?? null,
      topic: team.topic ?? null,
      repoUrl: team.repoUrl ?? null,
      siteUrl: team.siteUrl ?? null,
      progress: team.progress,
      memo: team.memo ?? null,
      members: team.members.map(({ studentId, role }) => {
        const student = studentOf.get(String(studentId))!; // 수강생은 지우지 않는다
        const dropped = student.status === 'DROPPED';
        return { studentId: String(studentId), name: student.name, role, dropped };
      }),
    }));
};

const toTeamProject = async (doc: TeamProjectRecord): Promise<TeamProjectResponse> => ({
  id: String(doc._id),
  round: doc.round,
  title: doc.title,
  startDate: utcToKstDate(doc.startDate),
  endDate: utcToKstDate(doc.endDate),
  teams: await toTeams(doc.teams),
});

const withLabel = async (doc: TeamProjectRecord) => ({
  data: await toTeamProject(doc),
  label: await getProjectLabel(doc),
});

const toFields = ({ title, startDate, endDate }: TeamProjectRequest) => ({
  title,
  startDate: kstDateToUtc(startDate),
  endDate: kstDateToUtc(endDate),
});

/** GET /api/cohorts/[id]/team-projects. 차수 순, 팀 포함 */
export const listTeamProjects = async (cohortId: string) => {
  await findCohort(cohortId);
  const docs = await TeamProject.find({ cohortId }).sort({ round: 1 }).lean<TeamProjectRecord[]>();
  return Promise.all(docs.map(toTeamProject));
};

export const createTeamProject = async (cohortId: string, body: TeamProjectRequest) => {
  await findCohort(cohortId);
  const round = await insertNextRound(
    () => TeamProject.findOne({ cohortId }, { round: 1 }).sort({ round: -1 }).lean(),
    (next) => TeamProject.create({ ...toFields(body), cohortId, round: next, teams: [] }),
  );
  const doc = await TeamProject.findOne({ cohortId, round }).lean<TeamProjectRecord>();
  return withLabel(doc!);
};

export const updateTeamProject = async (id: string, body: TeamProjectRequest) => {
  await connectDB();
  const doc = await TeamProject.findByIdAndUpdate(
    id,
    { $set: toFields(body) },
    { new: true },
  ).lean<TeamProjectRecord>();
  if (!doc) throw apiErrors.notFound();
  return withLabel(doc);
};

export const deleteTeamProject = async (id: string) => {
  const project = await findTeamProject(id);
  // 확인한 뒤 다른 관리자가 팀을 추가해도 지우지 않도록 조건을 함께 건다
  const { deletedCount } = await TeamProject.deleteOne({ _id: id, 'teams.0': { $exists: false } });
  if (deletedCount === 0) {
    throw new ApiError(
      409,
      'TEAM_PROJECT_HAS_TEAMS',
      '팀이 있는 차수는 삭제할 수 없습니다. 팀을 먼저 삭제해 주세요.',
    );
  }
  return { label: await getProjectLabel(project) };
};

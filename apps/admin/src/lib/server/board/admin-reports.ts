import 'server-only';

import { apiErrors, buildPageMeta } from '@repo/api';
import {
  BoardComment,
  BoardPost,
  BoardReport,
  connectDB,
  type BoardCommentDoc,
  type BoardPostDoc,
  type BoardReportDoc,
} from '@repo/db';
import type { z } from 'zod';

import { adminBoardReportListQuerySchema, type AdminBoardReport } from '@/lib/schema/board';
import { findAdminNames } from '@/lib/server/admin-users';

import { loadAdminBoardAuthors } from './admin-board-authors';

type ObjectId = BoardReportDoc['targetId'];
type ReportRecord = BoardReportDoc & { _id: ObjectId };
type PostRecord = BoardPostDoc & { _id: ObjectId };
type CommentRecord = BoardCommentDoc & { _id: ObjectId };
type ListQuery = z.infer<typeof adminBoardReportListQuerySchema>;

/** 대상의 지금 상태. 댓글이 살아 있어도 글이 삭제됐으면 DELETED */
const targetStateOf = (target: PostRecord | CommentRecord, post: PostRecord) => {
  if (target.deletedAt || post.deletedAt) return 'DELETED';
  return target.hiddenAt ? 'HIDDEN' : 'VISIBLE';
};

/** 신고 문서 → 응답 모양. 글·댓글·회원·처리자를 한 번에 조회한다 */
const toAdminReports = async (reports: ReportRecord[]) => {
  const commentIds = reports.filter((r) => r.targetType === 'COMMENT').map((r) => r.targetId);
  const [posts, comments, adminNames] = await Promise.all([
    BoardPost.find({ _id: { $in: reports.map((r) => r.postId) } }, { contentHtml: 0 }).lean<
      PostRecord[]
    >(),
    BoardComment.find({ _id: { $in: commentIds } }).lean<CommentRecord[]>(),
    findAdminNames(reports.map((r) => r.handledBy)),
  ]);
  const postById = new Map(posts.map((post) => [String(post._id), post]));
  const commentById = new Map(comments.map((comment) => [String(comment._id), comment]));
  // 신고자도 작성자와 같은 모양(AdminBoardAuthor)이라 같은 조회에 넣는다
  const reporters = reports.map((r) => ({
    authorId: r.reporterId,
    authorWithdrawn: !r.reporterId,
  }));
  const authorOf = await loadAdminBoardAuthors([...posts, ...comments, ...reporters]);

  return reports.map((report, i): AdminBoardReport => {
    // 글·댓글은 soft 삭제만 하므로 신고 대상 문서는 항상 있다
    const post = postById.get(String(report.postId))!;
    const comment = commentById.get(String(report.targetId));
    const target = report.targetType === 'COMMENT' ? comment! : post;
    const handlerName = report.handledBy && adminNames.get(String(report.handledBy));
    return {
      id: String(report._id),
      targetType: report.targetType,
      post: { id: String(post._id), title: post.title },
      comment: comment ? { id: String(comment._id), content: comment.content } : null,
      targetAuthor: authorOf(target),
      targetState: targetStateOf(target, post),
      reporter: authorOf(reporters[i]!),
      reason: report.reason,
      status: report.status,
      handledBy: handlerName ? { id: String(report.handledBy), name: handlerName } : null,
      handledAt: report.handledAt?.toISOString() ?? null,
      createdAt: report.createdAt.toISOString(),
    };
  });
};

/** 신고 목록, 신고 시각 최신순 (10번 admin, ADM-16 "신고" 탭) */
export const listAdminReports = async ({ page, limit, status, targetType }: ListQuery) => {
  await connectDB();
  const filter = { ...(status ? { status } : {}), ...(targetType ? { targetType } : {}) };
  const [reports, total] = await Promise.all([
    BoardReport.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<ReportRecord[]>(),
    BoardReport.countDocuments(filter),
  ]);
  return { data: await toAdminReports(reports), page: buildPageMeta({ page, limit, total }) };
};

export const findReport = async (id: string) => {
  await connectDB();
  const report = await BoardReport.findById(id).lean<ReportRecord>();
  if (!report) throw apiErrors.notFound();
  return report;
};

/** 신고 한 건 (10번 admin, 신고 검토 페이지) */
export const getAdminReport = async (id: string) => {
  const [report] = await toAdminReports([await findReport(id)]);
  return report!;
};

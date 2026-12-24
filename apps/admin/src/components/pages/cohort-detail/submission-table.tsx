'use client';

import { Badge, EmptyState } from '@repo/ui';

import { BlockLoading, ErrorState } from '@/components/ui';
import { useSubmissions } from '@/hooks/cohort-detail';
import { formatKstMonthDayTime } from '@/lib/utils/date';

import { SubmissionCheckbox } from './submission-checkbox';
import { SubmissionDownloadButton } from './submission-download-button';

const MB = 1024 * 1024;

const formatFileSize = (size: number) =>
  size < MB ? `${Math.ceil(size / 1024)}KB` : `${(size / MB).toFixed(1)}MB`;

type SubmissionTableProps = {
  cohortId: string;
  assignmentId: string;
  canEdit: boolean;
  onError: (message: string) => void;
};

export const SubmissionTable = ({
  cohortId,
  assignmentId,
  canEdit,
  onError,
}: SubmissionTableProps) => {
  const { data: rows, error, isPending, refetch } = useSubmissions(assignmentId);

  if (isPending) return <BlockLoading />;
  if (!rows) return <ErrorState message={error.message} onRetry={() => refetch()} />;
  if (rows.length === 0) return <EmptyState title="등록된 수강생이 없어요." />;

  return (
    <div className="flex flex-col gap-16">
      <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
        <table className="w-full table-fixed text-left text-14 text-text-body">
          <thead className="bg-bg-subtle text-13 text-text-secondary">
            <tr>
              <th className="w-[17%] py-12 pr-12 pl-20">이름</th>
              <th className="w-96 px-12 py-12">제출</th>
              <th className="w-[18%] px-12 py-12">체크한 시각</th>
              <th className="w-[18%] px-12 py-12">체크한 관리자</th>
              <th className="py-12 pr-20 pl-12">제출 파일</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.studentId} className="border-t border-border-divider">
                <td
                  className="truncate py-10 pr-12 pl-20 font-bold text-text-primary"
                  title={row.studentName}
                >
                  {row.studentName}
                </td>
                <td className="px-12 py-10">
                  {canEdit ? (
                    <SubmissionCheckbox
                      cohortId={cohortId}
                      assignmentId={assignmentId}
                      row={row}
                      onError={onError}
                    />
                  ) : (
                    <Badge tone={row.submitted ? 'brand' : 'neutral'} size="table">
                      {row.submitted ? '제출' : '미제출'}
                    </Badge>
                  )}
                </td>
                <td className="px-12 py-10">
                  {row.submittedAt && formatKstMonthDayTime(row.submittedAt)}
                </td>
                <td className="truncate px-12 py-10" title={row.checkedBy?.name}>
                  {row.checkedBy?.name}
                </td>
                <td className="py-10 pr-20 pl-12">
                  {row.file && (
                    <div className="flex items-center gap-12">
                      <span className="flex min-w-0" title={row.file.fileName}>
                        <span className="truncate">{row.file.fileName}</span>
                        <span className="shrink-0 whitespace-pre">
                          {` · ${formatFileSize(row.file.size)}`}
                        </span>
                      </span>
                      <SubmissionDownloadButton
                        assignmentId={assignmentId}
                        studentId={row.studentId}
                        studentName={row.studentName}
                        onError={onError}
                      />
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-13 leading-[18px] text-text-secondary">
        {rows.length}명 · 이름순 · 파일은 수강생이 올린 경우에만 보여요.
      </p>
    </div>
  );
};

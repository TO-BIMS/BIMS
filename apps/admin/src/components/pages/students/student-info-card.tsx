import { CohortBadge } from '@repo/ui';
import Link from 'next/link';

import { StudentStatusBadge } from '@/components/ui';
import { STUDENT_GENDER_LABELS } from '@/lib/constants';
import type { AdminStudentDetail } from '@/lib/schema/students';

const formatPhone = (phone: string) => phone.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3');

export const StudentInfoCard = ({ student }: { student: AdminStudentDetail }) => (
  <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
    <h2 className="text-17 leading-[26px] font-bold text-text-primary">수강생 정보</h2>
    <dl className="mt-16 grid grid-cols-[140px_1fr] gap-x-16 gap-y-12 text-15 leading-[24px] text-text-primary">
      <dt className="font-bold text-text-secondary">이름</dt>
      <dd className="font-bold break-all">{student.name}</dd>
      <dt className="font-bold text-text-secondary">이메일</dt>
      <dd className="break-all">{student.email}</dd>
      <dt className="font-bold text-text-secondary">전화번호</dt>
      <dd>{student.phone ? formatPhone(student.phone) : '-'}</dd>
      <dt className="font-bold text-text-secondary">성별</dt>
      <dd>{student.gender ? STUDENT_GENDER_LABELS[student.gender] : '-'}</dd>
      <dt className="font-bold text-text-secondary">기수</dt>
      <dd>
        <Link href={`/cohorts/${student.cohortId}`} aria-label={`${student.cohortName} 상세`}>
          <CohortBadge badge={student.cohortBadge} />
        </Link>
      </dd>
      <dt className="self-center font-bold text-text-secondary">상태</dt>
      <dd>
        <StudentStatusBadge status={student.status} size="md" />
      </dd>
    </dl>
  </section>
);

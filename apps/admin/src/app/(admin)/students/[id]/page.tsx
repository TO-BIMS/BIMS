import { ApiError } from '@repo/api';
import { idParam } from '@repo/db/schemas';
import { buttonVariants, Icon, PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { StudentDetail } from '@/components/pages/students';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { studentKeys } from '@/lib/query/query-key';
import { studentAttendanceQuerySchema, type StudentAttendance } from '@/lib/schema/students';
import { findStudent, getStudentAttendance, toDetail } from '@/lib/server/students';
import { createStudentAttendanceHref } from '@/lib/utils/students';

export const generateMetadata = (): Metadata => createPageMetadata('수강생 상세');

const StudentDetailPage = async ({ params, searchParams }: PageProps<'/students/[id]'>) => {
  await requirePageAccess('STUDENTS_VIEW');
  const { id } = await params;
  const { list: listParam, attendancePage } = await searchParams;
  // 들어온 목록의 조건. 주소로 바로 들어왔으면 없다
  const list = listParam?.toString();

  // 형식이 틀린 id로 조회하면 DB 오류(500)가 나서 먼저 막는다
  if (!idParam.safeParse(id).success) notFound();
  const doc = await findStudent(id).catch((error: unknown) => {
    // 없는 수강생만 404로 보내고 DB 장애 등은 에러 화면으로 넘긴다
    if (error instanceof ApiError) return null;
    throw error;
  });
  if (!doc) notFound();

  // 쪽 번호가 잘못됐으면 1쪽을 보여 준다
  const attendanceQuery =
    studentAttendanceQuerySchema.safeParse({ page: attendancePage }).data ??
    studentAttendanceQuerySchema.parse({});
  const attendanceKey = studentKeys.attendance(id, attendanceQuery.page);

  const queryClient = new QueryClient();
  const [detail] = await Promise.all([
    toDetail(doc),
    queryClient.prefetchQuery({
      queryKey: attendanceKey,
      queryFn: () => getStudentAttendance(id, attendanceQuery),
    }),
  ]);
  queryClient.setQueryData(studentKeys.detail(id), detail);

  // 마지막 쪽을 넘겼으면 기록이 없다고 잘못 보이지 않게 1쪽으로 보낸다
  const records = queryClient.getQueryData<StudentAttendance>(attendanceKey)?.records;
  if (records && records.data.length === 0 && records.page.total > 0) {
    redirect(createStudentAttendanceHref(new URLSearchParams(list && { list }), id, 1));
  }

  return (
    <PageContainer variant="admin" className="flex flex-col gap-16">
      <Link
        href={list ? `/students?${list}` : '/students'}
        className={buttonVariants({ variant: 'link', className: 'self-start text-15' })}
      >
        <Icon type="chevron-left" className="size-16" />
        수강생 목록
      </Link>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <StudentDetail id={id} attendancePage={attendanceQuery.page} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default StudentDetailPage;

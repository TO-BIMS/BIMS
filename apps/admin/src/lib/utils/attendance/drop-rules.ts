import type { DropType, StudentStatus } from '@repo/db/constants';

type DroppableStudent = {
  status: StudentStatus;
  drop?: { type: DropType; droppedAt: Date } | null;
};

/** 개강 전 취소는 출석 통계에서 뺀다. 복귀한 수강생은 drop이 남아 있어도 status가 DROPPED가 아니다 */
export const isPreStartDrop = ({ status, drop }: DroppableStudent) =>
  status === 'DROPPED' && drop?.type !== 'DROP_OUT';

/** 출결을 셀 수업인지. 하차한 수강생은 하차 전에 시작한 수업까지 */
// SPEC: 07 PM 결정(2026-12-24) 하차해도 참여한 이력은 통계에 남긴다. 기수 상세·수강생 상세·보고서가 함께 쓴다
export const isBeforeDrop = ({ status, drop }: DroppableStudent, startAt: Date) =>
  status !== 'DROPPED' || !drop || startAt < drop.droppedAt;

import 'server-only';

import { AuditLog, connectDB } from '@repo/db';
import type { AuditAction } from '@repo/db/constants';
import * as Sentry from '@sentry/nextjs';

import type { AdminContext } from '@/lib/auth';

type AuditEntry = {
  action: AuditAction;
  /** 대상 문서가 하나가 아닌 작업(배너 순서 변경 등)에서만 생략한다 */
  targetId?: string;
  /** 화면에 보이는 한 문장. 이름은 수강생·관리자만, 이메일·전화번호 등은 금지 (20번) */
  summary: string;
};

/** 감사 로그 한 건 (20번). Route Handler에서 작업이 성공한 뒤 부른다. 실패해도 에러를 던지지 않는다 */
export const recordAudit = async (admin: AdminContext, entry: AuditEntry) => {
  try {
    await connectDB();
    const { id, name } = admin.session.user;
    await AuditLog.create({ actorId: id, actorName: name, actorRole: admin.role, ...entry });
  } catch (error) {
    // SPEC: 20 PM 결정(2026-12-16) 에러 객체·summary에는 이름이 들어갈 수 있어 action과 에러 이름만 보낸다
    Sentry.captureMessage('감사 로그 저장 실패', {
      level: 'error',
      tags: {
        auditAction: entry.action,
        auditError: error instanceof Error ? error.name : 'UnknownError',
      },
    });
  }
};

import * as Sentry from '@sentry/nextjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { countEmailToday, reserveEmailCodeToday } from './count-email-today';
import { notify } from './notify';
import { toKstDate } from './to-kst-date';

const send = vi.fn();
vi.mock('resend', () => ({
  Resend: class {
    emails = { send };
  },
}));
vi.mock('@sentry/nextjs', () => ({ captureMessage: vi.fn() }));
vi.mock('./count-email-today', () => ({
  countEmailToday: vi.fn(),
  reserveEmailCodeToday: vi.fn(),
}));

const cohort = { courseCode: 'FE', number: 16 };
const accepted = {
  to: 'applicant@example.com',
  name: '홍길동',
  cohort,
  inviteUrl: 'https://bims.kr/invite/abc123',
  // KST로는 2027-01-06 23:00
  expiresAt: new Date('2027-01-06T14:00:00Z'),
};

beforeEach(() => {
  vi.stubEnv('RESEND_API_KEY', 're_test');
  vi.stubEnv('EMAIL_FROM', 'T/O Camp <no-reply@mail.bims.kr>');
  vi.mocked(countEmailToday).mockResolvedValue(1);
  vi.mocked(reserveEmailCodeToday).mockResolvedValue(true);
  send.mockResolvedValue({ data: { id: 'email_1' }, error: null });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe('notify (13번)', () => {
  it('키가 없는 환경에서는 발송하지 않고 오류도 나지 않는다 (세지도 않는다)', async () => {
    vi.stubEnv('RESEND_API_KEY', '');

    await expect(notify.rejected({ to: 'a@example.com', name: '홍길동', cohort })).resolves.toBe(
      'SKIPPED_NO_KEY',
    );
    expect(countEmailToday).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
    expect(Sentry.captureMessage).not.toHaveBeenCalled();
  });

  it('운영에서 키가 없으면 FAILED, Sentry에 메일 종류와 missing_api_key만 보고한다 (세지도 보내지도 않는다)', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    vi.stubEnv('VERCEL_ENV', 'production');

    await expect(notify.accepted(accepted)).resolves.toBe('FAILED');
    // 인자가 이것뿐이므로 받는 주소·이름은 보내지 않는다
    expect(vi.mocked(Sentry.captureMessage).mock.calls).toEqual([
      [
        'Email send failed',
        { level: 'error', tags: { emailKind: 'accepted', emailError: 'missing_api_key' } },
      ],
    ]);
    expect(countEmailToday).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it('오늘 90통째까지는 보내고 91통째부터 SKIPPED_DAILY_LIMIT', async () => {
    vi.mocked(countEmailToday).mockResolvedValueOnce(90).mockResolvedValueOnce(91);

    await expect(
      notify.applicationReceived({ to: 'a@example.com', name: 'A', cohort }),
    ).resolves.toBe('SENT');
    await expect(
      notify.applicationReceived({ to: 'a@example.com', name: 'A', cohort }),
    ).resolves.toBe('SKIPPED_DAILY_LIMIT');
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('Resend 발송이 실패하면 FAILED를 돌려주고 Sentry에 메일 종류·에러 이름만 보고된다(개인정보 없음)', async () => {
    send.mockResolvedValue({ data: null, error: { name: 'validation_error', message: 'bad' } });

    await expect(notify.accepted(accepted)).resolves.toBe('FAILED');
    expect(Sentry.captureMessage).toHaveBeenCalledWith('Email send failed', {
      level: 'error',
      tags: { emailKind: 'accepted', emailError: 'validation_error' },
    });
    const reported = JSON.stringify(vi.mocked(Sentry.captureMessage).mock.calls);
    expect(reported).not.toContain(accepted.to);
    expect(reported).not.toContain(accepted.name);
  });

  it('Resend 호출이 예외를 던져도 FAILED', async () => {
    send.mockRejectedValue(new TypeError('fetch failed'));

    await expect(notify.rejected({ to: 'a@example.com', name: 'A', cohort })).resolves.toBe(
      'FAILED',
    );
    expect(Sentry.captureMessage).toHaveBeenCalledOnce();
  });

  it('로컬 개발에서 승인하면 [notify] accepted → 이메일 / 초대 링크 로그가 찍힌다', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});

    await notify.accepted(accepted);
    expect(info).toHaveBeenCalledWith(`[notify] accepted → ${accepted.to} / ${accepted.inviteUrl}`);
  });

  it('Production에서 승인해도 [notify] 로그가 찍히지 않는다', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});

    await notify.accepted(accepted);
    expect(info).not.toHaveBeenCalled();
  });

  it('6종 모두 제목·본문·바닥글은 한국어이고, 영어는 공통 안내문에만 있다', async () => {
    const applicant = { to: 'a@example.com', name: '홍길동', cohort };
    await notify.applicationReceived(applicant);
    await notify.accepted(accepted);
    await notify.rejected(applicant);
    await notify.acceptanceCanceled(applicant);
    await notify.inquiryReply({
      to: 'a@example.com',
      name: '홍길동',
      inquiryType: 'COST',
      inquiryContent: '지원금이 있나요?',
      answer: '네, 있습니다.',
    });
    await notify.emailCode({ to: 'a@example.com', code: '123456' });

    const mails = send.mock.calls.map(([mail]) => mail);
    expect(mails.map((mail) => mail.subject)).toEqual([
      '[T/O Camp] FE 16기 지원이 접수되었습니다',
      '[T/O Camp] FE 16기 합격을 축하드립니다',
      '[T/O Camp] FE 16기 지원 결과 안내',
      '[T/O Camp] FE 16기 합격 취소 안내',
      '[T/O Camp] 문의하신 내용에 답변드립니다',
      '[T/O Camp] 이메일 인증번호 안내',
    ]);
    const englishNotice =
      'This message was sent from a team project of EST Camp Frontend Cohort 16. If you received this email by mistake because of an incorrectly entered address, we sincerely apologize.';
    for (const { text } of mails) {
      expect(text).toContain('본 메시지는 이스트캠프 FE 16기 팀 프로젝트에서 발송된 메시지입니다.');
      expect(text).toContain(englishNotice);
      expect(text).toContain('이 메일은 발신 전용입니다.');
      // 영어 단어가 세 개 이어지면 영어 문장으로 본다(T/O Camp FE는 걸리지 않는다)
      expect(text.replace(englishNotice, '')).not.toMatch(/[A-Za-z]+ [a-z]+ [a-z]+/);
    }
  });

  it('합격 메일: 7.4 문구, 초대 링크, KST 만료일, HTML과 텍스트 버전', async () => {
    await notify.accepted(accepted);

    const mail = send.mock.calls[0]![0];
    expect(mail.from).toBe('T/O Camp <no-reply@mail.bims.kr>');
    expect(mail.to).toBe(accepted.to);
    expect(mail.html).toContain(`href="${accepted.inviteUrl}"`);
    expect(mail.text).toContain(
      '홍길동님 안녕하세요, T/O Camp FE 16기에 지원해 주셔서 감사합니다.',
    );
    expect(mail.text).toContain('2027-01-06까지 유효합니다');
  });

  it('합격 메일: 수강 확정 안내와 버튼', async () => {
    await notify.accepted(accepted);
    const { text } = send.mock.calls[0]![0];
    expect(text).toContain('수강을 확정해야 수강생으로 등록됩니다.');
    expect(text).toContain('수강 확정하기');
    expect(text).not.toContain('연동');
  });

  it('합격 취소 메일: 7.4 ⑤ 문구, 링크 없음', async () => {
    await notify.acceptanceCanceled({ to: 'a@example.com', name: '홍길동', cohort });
    const mail = send.mock.calls[0]![0];
    expect(mail.text).toContain(
      '수강 확정이 이루어지지 않아 FE 16기 합격이 취소되었음을 안내드립니다.',
    );
    expect(mail.html).not.toContain('/invite/');
  });

  it('인증번호 메일: 번호와 안내. 실패해도 Sentry에 번호를 보내지 않는다', async () => {
    send.mockResolvedValue({ data: null, error: { name: 'validation_error', message: 'bad' } });
    await expect(notify.emailCode({ to: 'a@example.com', code: '123456' })).resolves.toBe('FAILED');
    const { text } = send.mock.calls[0]![0];
    expect(text).toContain('T/O Camp 홈페이지에서 아래 인증번호를 입력해 주세요.');
    expect(text).toContain('123456');
    expect(text).toContain('인증번호는 10분 동안 쓸 수 있습니다.');
    expect(JSON.stringify(vi.mocked(Sentry.captureMessage).mock.calls)).not.toContain('123456');
  });

  it('문의 답변: 유형을 한국어로 바꿔 넣는다', async () => {
    await notify.inquiryReply({
      to: 'a@example.com',
      name: '홍길동',
      inquiryType: 'COST',
      inquiryContent: '지원금이 있나요?',
      answer: '네, 있습니다.',
    });

    const mail = send.mock.calls[0]![0];
    expect(mail.text).toContain('· 문의 유형: 비용·지원금');
    expect(mail.text).toContain('· 답변: 네, 있습니다.');
  });
});

describe('toKstDate', () => {
  it('KST 자정 전후', () => {
    expect(toKstDate(new Date('2026-12-13T14:59:59Z'))).toBe('2026-12-13');
    expect(toKstDate(new Date('2026-12-13T15:00:00Z'))).toBe('2026-12-14');
  });
});

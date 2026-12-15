import { describe, expect, it } from 'vitest';

import { agree } from './agree';
import { emailInput } from './email-input';
import { idParam } from './id-param';
import { optionalQueryText } from './optional-query-text';
import { personNameInput } from './person-name-input';
import { phoneInput } from './phone-input';

describe('00번 공통 입력 규칙', () => {
  it('emailInput: trim·소문자 변환, 254자 이하', () => {
    expect(emailInput.parse('  User@Example.COM ')).toBe('user@example.com');
    expect(emailInput.safeParse('not-email').success).toBe(false);
    const local = 'a'.repeat(64);
    const domain = `${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(57)}.com`;
    const at254 = `${local}@${domain}`;
    expect(at254).toHaveLength(254);
    expect(emailInput.safeParse(`${at254}`).success).toBe(true);
    expect(emailInput.safeParse(`a${at254}`).success).toBe(false);
  });

  it('emailInput: 실패 문구 (00번 2026-12-14)', () => {
    const message = (value: string) => emailInput.safeParse(value).error?.issues[0]?.message;
    expect(message('  ')).toBe('이메일을 입력해 주세요.');
    expect(message('not-email')).toBe('올바른 이메일 주소를 입력해 주세요.');
    expect(message(`${'a'.repeat(250)}@b.com`)).toBe('올바른 이메일 주소를 입력해 주세요.');
  });

  it('personNameInput: trim 후 2~20자', () => {
    expect(personNameInput.parse('  홍길동 ')).toBe('홍길동');
    expect(personNameInput.safeParse('가나').success).toBe(true);
    expect(personNameInput.safeParse('가').success).toBe(false);
    expect(personNameInput.safeParse(' 가 ').success).toBe(false);
    expect(personNameInput.safeParse('가'.repeat(20)).success).toBe(true);
    expect(personNameInput.safeParse('가'.repeat(21)).success).toBe(false);
  });

  it('personNameInput: 실패 문구 (00번 2026-12-14)', () => {
    const message = (value: string) => personNameInput.safeParse(value).error?.issues[0]?.message;
    expect(message('  ')).toBe('이름을 입력해 주세요.');
    expect(message('가')).toBe('이름은 2~20자로 입력해 주세요.');
    expect(message('가'.repeat(21))).toBe('이름은 2~20자로 입력해 주세요.');
  });

  it('phoneInput: 하이픈 있음·없음 모두 받고 숫자만 낸다', () => {
    expect(phoneInput.parse('010-1234-5678')).toBe('01012345678');
    expect(phoneInput.parse('01012345678')).toBe('01012345678');
    expect(phoneInput.parse('011-123-4567')).toBe('0111234567');
    expect(phoneInput.safeParse('012-1234-5678').success).toBe(false);
    expect(phoneInput.safeParse('02-123-4567').success).toBe(false);
    expect(phoneInput.safeParse('010-12-5678').success).toBe(false);
  });

  it('idParam: Id 형식이 아니면 실패(400)', () => {
    expect(idParam.safeParse('6751a1b2c3d4e5f6a7b8c9d0').success).toBe(true);
    expect(idParam.safeParse('abc').success).toBe(false);
  });

  it('agree: true만 허용', () => {
    expect(agree.safeParse(true).success).toBe(true);
    expect(agree.safeParse(false).success).toBe(false);
    expect(agree.safeParse('true').success).toBe(false);
  });

  it('agree: 빠지거나 false면 "필수 약관에 동의해 주세요."', () => {
    expect(agree.safeParse(false).error?.issues[0]?.message).toBe('필수 약관에 동의해 주세요.');
    expect(agree.safeParse(undefined).error?.issues[0]?.message).toBe('필수 약관에 동의해 주세요.');
  });

  it('optionalQueryText: 빈 문자열은 없는 것으로 본다', () => {
    expect(optionalQueryText.parse('')).toBeUndefined();
    expect(optionalQueryText.parse('   ')).toBeUndefined();
    expect(optionalQueryText.parse(undefined)).toBeUndefined();
    expect(optionalQueryText.parse(' 홍 ')).toBe('홍');
    // trim 뒤 50자까지, 51자는 실패
    expect(optionalQueryText.safeParse(` ${'가'.repeat(50)} `).success).toBe(true);
    expect(optionalQueryText.safeParse('가'.repeat(51)).success).toBe(false);
  });
});

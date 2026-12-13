import { describe, expect, it } from 'vitest';

import { isHoneypotFilled } from './is-honeypot-filled';

describe('isHoneypotFilled', () => {
  it('website에 값이 있으면 true', () => {
    expect(isHoneypotFilled({ name: '홍길동', website: 'https://spam.example' })).toBe(true);
  });

  it('문자열이 아닌 값이 들어와도 봇으로 본다', () => {
    expect(isHoneypotFilled({ website: 1 })).toBe(true);
  });

  it('비었거나 공백뿐이거나 없으면 false', () => {
    expect(isHoneypotFilled({ website: '' })).toBe(false);
    expect(isHoneypotFilled({ website: '   ' })).toBe(false);
    expect(isHoneypotFilled({ website: null })).toBe(false);
    expect(isHoneypotFilled({ name: '홍길동' })).toBe(false);
  });

  it('객체가 아닌 본문은 false', () => {
    expect(isHoneypotFilled(undefined)).toBe(false);
    expect(isHoneypotFilled('website')).toBe(false);
  });
});

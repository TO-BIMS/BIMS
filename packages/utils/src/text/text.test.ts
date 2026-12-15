import { describe, expect, it } from 'vitest';

import { escapeRegex } from './escape-regex';

describe('escapeRegex', () => {
  it('특수문자를 글자 그대로 찾는다', () => {
    expect(new RegExp(escapeRegex('a.b(c)*')).test('a.b(c)*')).toBe(true);
    expect(new RegExp(escapeRegex('a.b')).test('axb')).toBe(false);
  });
});

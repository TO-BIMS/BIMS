import { describe, expect, it } from 'vitest';

import { buildSeed } from './build-seed';
import { SAMPLE_PORTFOLIO_PDF } from './sample-pdf';
import { seedFiles } from './seed-files';

describe('시드 예시 파일', () => {
  it('아직 지우지 않은 포트폴리오 8개와 과제 파일 3개를 비공개 경로에 올린다', () => {
    const keys = seedFiles(buildSeed(new Date('2026-12-16T00:00:00Z'))).map((file) => file.key);
    expect(keys.filter((key) => key.startsWith('applications/'))).toHaveLength(8);
    expect(keys.filter((key) => key.startsWith('assignments/'))).toHaveLength(3);
    expect(new Set(keys).size).toBe(11);
  });

  it('PDF의 startxref가 실제 xref 위치를 가리킨다', () => {
    const text = SAMPLE_PORTFOLIO_PDF.toString('latin1');
    const offset = Number(/startxref\n(\d+)/.exec(text)?.[1]);
    expect(text.slice(offset, offset + 4)).toBe('xref');
  });
});

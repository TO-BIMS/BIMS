import { describe, expect, it } from 'vitest';

import { toThemeCss } from './build-tokens.mjs';

const color = (hex, alpha = 1) => ({
  $type: 'color',
  $value: { colorSpace: 'srgb', components: [0, 0, 0.16078431904315948], alpha, hex },
});

describe('toThemeCss', () => {
  it('Figma 토큰을 @theme 변수로 바꾼다', () => {
    const css = toThemeCss({
      Primitives: { brand: { midnight: color('#000029') }, alpha: { 6: color('#000029', 0.06) } },
      Semantic: { text: { primary: { $type: 'color', $value: '{Primitives.brand.midnight}' } } },
      radius: { md: { $type: 'number', $value: 12 } },
      spacing: { 16: { $type: 'number', $value: 16 } },
      font: { heading: { $type: 'string', $value: 'IBM Plex Sans KR' } },
    });

    expect(css).toContain('--color-brand-midnight: #000029;');
    expect(css).toContain('--color-alpha-6: rgb(0 0 41 / 0.06);');
    expect(css).toContain('--color-text-primary: var(--color-brand-midnight);');
    expect(css).toContain('--radius-md: 12px;');
    expect(css).toContain("--font-heading: 'IBM Plex Sans KR', sans-serif;");
    expect(css).not.toContain('spacing');
  });

  it('변환 규칙이 없는 토큰이면 멈춘다', () => {
    expect(() => toThemeCss({ shadow: { sm: { $type: 'number', $value: 2 } } })).toThrow(
      'shadow/sm',
    );
  });
});

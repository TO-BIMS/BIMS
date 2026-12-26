// Figma Variables 내보내기 JSON(tokens/figma-tokens.json)을 Tailwind v4 @theme CSS(tokens.css)로 바꾼다.
// 실행: pnpm --filter @repo/tailwind-config tokens
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// 컬렉션 이름(Primitives·Semantic)은 클래스 이름에서 뺀다: Primitives/base/50 → --color-base-50
const COLLECTIONS = ['Primitives', 'Semantic'];
// 간격은 tailwind.config.js의 px 확장(p-16 = 16px)과 값이 같아서 만들지 않는다.
const SKIPPED_GROUPS = ['spacing'];

const toName = (path) => path.filter((key) => !COLLECTIONS.includes(key)).join('-');

const toColor = (value) => {
  // 참조 값 "{Primitives.brand.periwinkle-500}" → var(--color-brand-periwinkle-500)
  if (typeof value === 'string') {
    return `var(--color-${toName(value.slice(1, -1).split('.'))})`;
  }
  if (value.alpha === 1) {
    return value.hex.toLowerCase();
  }
  const [r, g, b] = value.components.map((c) => Math.round(c * 255));
  return `rgb(${r} ${g} ${b} / ${Math.round(value.alpha * 100) / 100})`;
};

const toDeclaration = (path, token) => {
  const name = toName(path);
  const value = token.$value;

  if (token.$type === 'color') {
    return `  --color-${name}: ${toColor(value)};`;
  }
  if (path[0] === 'radius') {
    return `  --${name}: ${value}px;`;
  }
  if (path[0] === 'font') {
    return `  --${name}: '${value}', sans-serif;`;
  }
  // 새 종류의 토큰이 생기면 조용히 빠지지 않도록 멈춘다.
  throw new Error(`변환 규칙이 없는 토큰: ${path.join('/')} (${token.$type})`);
};

const collect = (node, path, lines) => {
  if ('$value' in node) {
    lines.push(toDeclaration(path, node));
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$') || SKIPPED_GROUPS.includes(key)) {
      continue;
    }
    collect(child, [...path, key], lines);
  }
};

export const toThemeCss = (tokens) => {
  const lines = [];
  collect(tokens, [], lines);
  return [
    '/* 자동 생성 파일: 직접 고치지 말고 tokens/figma-tokens.json을 바꾼 뒤 `pnpm --filter @repo/tailwind-config tokens` */',
    '@theme {',
    ...lines,
    '}',
    '',
  ].join('\n');
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = new URL('../', import.meta.url);
  const tokens = JSON.parse(readFileSync(new URL('tokens/figma-tokens.json', root), 'utf8'));
  writeFileSync(new URL('tokens.css', root), toThemeCss(tokens));
}

// src/assets/icons/*.svg를 모아 스프라이트 한 장(src/assets/sprite.svg)과 type 목록(src/lib/icon-types.ts)을 만든다.
// pnpm dev·build 전에 자동으로 돈다(각 앱 predev·prebuild). --check는 다시 만든 결과가 커밋된 파일과 다르면 실패한다(CI).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const srcDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');
const iconsDir = join(srcDir, 'assets', 'icons');
const spritePath = join(srcDir, 'assets', 'sprite.svg');
const typesPath = join(srcDir, 'lib', 'icon-types.ts');

// 크기는 Icon의 className이 정하므로 width·height를 지운다
const DROPPED_ATTRIBUTES = new Set(['xmlns', 'width', 'height', 'id', 'class']);

const toSymbol = (type, svg) => {
  const match = /^\s*<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(svg);
  if (!match) throw new Error(`${type}.svg: <svg> 하나로 된 파일이어야 합니다.`);
  const attributes = [];
  for (const [, name, value] of match[1].matchAll(/([\w:-]+)="([^"]*)"/g)) {
    if (!DROPPED_ATTRIBUTES.has(name)) attributes.push(`${name}="${value}"`);
  }
  if (!attributes.some((attribute) => attribute.startsWith('viewBox='))) {
    throw new Error(`${type}.svg: viewBox가 필요합니다.`);
  }
  const body = match[2].trim().replace(/>\s+</g, '><');
  // 한 스프라이트 안에서 id(clipPath 등)가 겹치면 다른 아이콘이 깨지므로 받지 않는다
  if (/\sid="/.test(body)) throw new Error(`${type}.svg: 안쪽 요소에 id를 쓸 수 없습니다.`);
  return `<symbol id="${type}" ${attributes.join(' ')}>${body}</symbol>`;
};

const build = () => {
  const types = [];
  const symbols = [];
  const files = readdirSync(iconsDir).filter((name) => name.endsWith('.svg'));
  for (const file of files.sort()) {
    const type = file.slice(0, -'.svg'.length);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(type)) {
      throw new Error(`${file}: 파일 이름은 kebab-case여야 합니다.`);
    }
    types.push(type);
    symbols.push(toSymbol(type, readFileSync(join(iconsDir, file), 'utf8')));
  }
  return {
    // Next.js가 정적 파일로 import하려면 루트에 크기가 있어야 한다. 아이콘 크기에는 영향 없음
    sprite: `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0">\n${symbols.join('\n')}\n</svg>\n`,
    iconTypes: [
      '// 자동 생성 파일: packages/ui/scripts/build-icons.mjs가 만든다. 직접 고치지 않는다',
      'export const ICON_TYPES = [',
      ...types.map((type) => `  '${type}',`),
      '] as const;',
      '',
      'export type IconType = (typeof ICON_TYPES)[number];',
      '',
    ].join('\n'),
  };
};

const readOrEmpty = (path) => {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return '';
  }
};

const { sprite, iconTypes } = build();
const outputs = [
  [spritePath, sprite],
  [typesPath, iconTypes],
];
const stale = outputs.filter(([path, content]) => readOrEmpty(path) !== content);

if (process.argv.includes('--check')) {
  if (stale.length > 0) {
    console.error(
      '아이콘 스프라이트가 최신이 아닙니다. pnpm --filter @repo/ui icons를 실행해 커밋하세요.',
    );
    process.exit(1);
  }
} else {
  // 바뀐 파일만 쓴다. 여러 앱이 동시에 띄워져도 같은 내용을 다시 쓰지 않게 한다
  for (const [path, content] of stale) writeFileSync(path, content);
}

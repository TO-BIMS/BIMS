// 에디터 서식 선택지. 에디터 툴바와 앱의 HTML sanitize(허용 style 값 검사)가 같은 목록을 쓴다.
// 'use client' 파일과 분리해 서버 코드에서도 값을 읽을 수 있게 한다.

export type RichTextStyleOption = {
  label: string;
  /** '' 이면 서식 해제(기본값) */
  value: string;
};

/**
 * 웹폰트를 따로 불러오지 않고 운영체제에 깔린 글꼴을 쓴다.
 * 글꼴이 없는 기기(예: macOS의 굴림)에서는 뒤에 적은 비슷한 글꼴로 대신 보인다.
 */
export const RICH_TEXT_FONT_FAMILIES: RichTextStyleOption[] = [
  { label: '기본 글꼴', value: '' },
  { label: '고딕', value: 'sans-serif' },
  { label: '명조', value: 'serif' },
  { label: '고정폭', value: 'monospace' },
  { label: '맑은 고딕', value: "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif" },
  { label: '애플 고딕', value: "'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif" },
  { label: '나눔고딕', value: "'Nanum Gothic', 'NanumGothic', sans-serif" },
  { label: '나눔명조', value: "'Nanum Myeongjo', 'NanumMyeongjo', serif" },
  { label: '굴림', value: "Gulim, 'Apple SD Gothic Neo', sans-serif" },
  { label: '돋움', value: "Dotum, 'Apple SD Gothic Neo', sans-serif" },
  { label: '바탕', value: 'Batang, AppleMyungjo, serif' },
  { label: '궁서', value: 'Gungsuh, AppleMyungjo, serif' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica, Arial, sans-serif' },
  { label: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
  { label: 'Tahoma', value: 'Tahoma, Geneva, sans-serif' },
  { label: 'Trebuchet MS', value: "'Trebuchet MS', Helvetica, sans-serif" },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Times New Roman', value: "'Times New Roman', Times, serif" },
  { label: 'Courier New', value: "'Courier New', Courier, monospace" },
  { label: 'Impact', value: 'Impact, Haettenschweiler, sans-serif' },
  { label: 'Comic Sans MS', value: "'Comic Sans MS', 'Comic Sans', cursive" },
];

/** 본문 기본 크기(16px)는 '기본 크기'로 두고, 10~72px를 고를 수 있게 한다 */
export const RICH_TEXT_FONT_SIZES: RichTextStyleOption[] = [
  { label: '기본 크기', value: '' },
  ...[10, 11, 12, 13, 14, 15, 17, 18, 20, 22, 24, 26, 28, 32, 36, 40, 48, 56, 64, 72].map(
    (size) => ({ label: String(size), value: `${size}px` }),
  ),
];

const PALETTE_HUES: { name: string; shades: [string, string, string, string] }[] = [
  { name: '빨강', shades: ['#fca5a5', '#ef4444', '#b91c1c', '#7f1d1d'] },
  { name: '주황', shades: ['#fdba74', '#f97316', '#c2410c', '#7c2d12'] },
  { name: '노랑', shades: ['#fde047', '#eab308', '#a16207', '#713f12'] },
  { name: '초록', shades: ['#86efac', '#22c55e', '#15803d', '#14532d'] },
  { name: '청록', shades: ['#5eead4', '#14b8a6', '#0f766e', '#134e4a'] },
  { name: '파랑', shades: ['#93c5fd', '#3b82f6', '#1d4ed8', '#1e3a8a'] },
  { name: '보라', shades: ['#d8b4fe', '#a855f7', '#7e22ce', '#581c87'] },
  { name: '분홍', shades: ['#f9a8d4', '#ec4899', '#be185d', '#831843'] },
];

const SHADE_PREFIXES = ['연한 ', '', '진한 ', '아주 진한 '] as const;
const SHADE_INDEXES = [0, 1, 2, 3] as const;

/** 팔레트 한 줄에 놓는 색 수 (회색 줄 + 색상별 진하기 4줄) */
export const RICH_TEXT_PALETTE_COLUMNS = PALETTE_HUES.length;

/** 글자 색 팔레트. 첫 줄은 검정~흰색, 다음 줄부터 연한 색 → 아주 진한 색 */
export const RICH_TEXT_COLOR_PALETTE: RichTextStyleOption[] = [
  { label: '검정', value: '#000000' },
  { label: '아주 진한 회색', value: '#262626' },
  { label: '진한 회색', value: '#404040' },
  { label: '회색', value: '#737373' },
  { label: '밝은 회색', value: '#a3a3a3' },
  { label: '연한 회색', value: '#d4d4d4' },
  { label: '아주 연한 회색', value: '#e5e5e5' },
  { label: '흰색', value: '#ffffff' },
  ...SHADE_INDEXES.flatMap((shadeIndex) =>
    PALETTE_HUES.map((hue) => ({
      label: `${SHADE_PREFIXES[shadeIndex]}${hue.name}`,
      value: hue.shades[shadeIndex],
    })),
  ),
];

/** 이전 선택지에 있던 색. 이미 저장된 글의 색이 sanitize에서 지워지지 않도록 허용만 해 둔다 */
const LEGACY_COLORS: RichTextStyleOption[] = [
  { label: '회색', value: '#6b7280' },
  { label: '빨강', value: '#dc2626' },
  { label: '주황', value: '#ea580c' },
  { label: '초록', value: '#16a34a' },
  { label: '파랑', value: '#2563eb' },
  { label: '보라', value: '#7c3aed' },
];

/** 글자 색 허용 목록 (기본 + 팔레트 + 이전 색). sanitize가 쓴다 */
export const RICH_TEXT_COLORS: RichTextStyleOption[] = [
  { label: '기본 색', value: '' },
  ...RICH_TEXT_COLOR_PALETTE,
  ...LEGACY_COLORS,
];

/** 배경색(형광펜) 팔레트. 글자가 잘 읽히도록 연한 색만 둔다. 줄마다 연한 → 진한 형광 */
export const RICH_TEXT_BACKGROUND_PALETTE: RichTextStyleOption[] = [
  { label: '아주 연한 빨강', value: '#fee2e2' },
  { label: '아주 연한 주황', value: '#ffedd5' },
  { label: '아주 연한 노랑', value: '#fef9c3' },
  { label: '아주 연한 초록', value: '#dcfce7' },
  { label: '아주 연한 청록', value: '#ccfbf1' },
  { label: '아주 연한 파랑', value: '#dbeafe' },
  { label: '아주 연한 보라', value: '#f3e8ff' },
  { label: '아주 연한 분홍', value: '#fce7f3' },
  { label: '연한 빨강', value: '#fecaca' },
  { label: '연한 주황', value: '#fed7aa' },
  { label: '노랑', value: '#fef08a' },
  { label: '초록', value: '#bbf7d0' },
  { label: '연한 청록', value: '#99f6e4' },
  { label: '파랑', value: '#bfdbfe' },
  { label: '연한 보라', value: '#e9d5ff' },
  { label: '분홍', value: '#fbcfe8' },
  { label: '형광 빨강', value: '#fca5a5' },
  { label: '형광 주황', value: '#fdba74' },
  { label: '형광 노랑', value: '#fde047' },
  { label: '형광 초록', value: '#86efac' },
  { label: '형광 청록', value: '#5eead4' },
  { label: '형광 파랑', value: '#93c5fd' },
  { label: '형광 보라', value: '#d8b4fe' },
  { label: '형광 분홍', value: '#f9a8d4' },
];

/** 배경색 허용 목록 (없음 + 팔레트 + 이전 선택지에만 있던 회색). sanitize가 쓴다 */
export const RICH_TEXT_BACKGROUND_COLORS: RichTextStyleOption[] = [
  { label: '배경 없음', value: '' },
  ...RICH_TEXT_BACKGROUND_PALETTE,
  { label: '회색', value: '#e5e7eb' },
];

export const RICH_TEXT_ALIGNMENTS = ['left', 'center', 'right'] as const;
export type RichTextAlignment = (typeof RICH_TEXT_ALIGNMENTS)[number];

const hexToRgb = (hex: string) => {
  const value = hex.replace('#', '');
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);
  return `rgb(${r},${g},${b})`;
};

/**
 * 서식 값을 비교용으로 맞춘다. 저장된 HTML을 다시 읽으면 브라우저가 '#dc2626'을
 * 'rgb(220, 38, 38)'로, 글꼴을 따옴표 붙은 값으로 바꾸므로 둘 다 같은 값으로 본다.
 */
export const normalizeStyleValue = (value: string) => {
  const compact = value
    .trim()
    .toLowerCase()
    .replace(/['"\s]/g, '');
  return /^#[\da-f]{6}$/.test(compact) ? hexToRgb(compact) : compact;
};

/** 현재 값과 같은 선택지의 value. 없으면 '' */
export const findStyleOptionValue = (options: RichTextStyleOption[], current?: string | null) => {
  if (!current) return '';
  const target = normalizeStyleValue(current);
  return (
    options.find((option) => option.value && normalizeStyleValue(option.value) === target)?.value ??
    ''
  );
};

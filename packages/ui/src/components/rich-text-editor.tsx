'use client';

import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import {
  BackgroundColor,
  Color,
  FontFamily,
  FontSize,
  TextStyle,
} from '@tiptap/extension-text-style';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react';

import { cn } from '../lib/cn';
import {
  findStyleOptionValue,
  RICH_TEXT_ALIGNMENTS,
  RICH_TEXT_BACKGROUND_COLORS,
  RICH_TEXT_BACKGROUND_PALETTE,
  RICH_TEXT_COLOR_PALETTE,
  RICH_TEXT_COLORS,
  RICH_TEXT_FONT_FAMILIES,
  RICH_TEXT_FONT_SIZES,
  RICH_TEXT_PALETTE_COLUMNS,
  type RichTextAlignment,
  type RichTextStyleOption,
} from '../lib/rich-text-style-options';

export type RichTextEditorFeatures = {
  /** 글자 꾸미기 */
  bold?: boolean;
  italic?: boolean;
  /** 글자 모양 (HTML style로 저장) */
  fontFamily?: boolean;
  fontSize?: boolean;
  color?: boolean;
  backgroundColor?: boolean;
  /** 문단 */
  align?: boolean;
  list?: boolean;
  /** 삽입 */
  link?: boolean;
  image?: boolean;
};

export type RichTextEditorProps = {
  /** HTML 문자열. 비어 있으면 '' */
  value: string;
  onChange: (html: string) => void;
  /**
   * 켤 기능. 기본은 굵게·기울임·목록·링크·이미지만 켜져 있고,
   * style로 저장되는 글자 모양·정렬은 필요한 화면에서 켠다 (docs/specs/10, 09)
   */
  features?: RichTextEditorFeatures;
  /**
   * 이미지 파일을 받아 에디터에 넣을 src를 돌려준다. 검사·업로드는 앱이 맡는다.
   * null을 돌려주면 넣지 않는다(검사 실패 등).
   */
  onPickImage?: (file: File) => Promise<string | null>;
  /** 이미지 최대 장수. 다 차면 이미지 버튼을 막는다 */
  maxImages?: number;
  /** 이미지 버튼이 막혔을 때 누르면 호출된다(안내 문구 표시용) */
  onImageLimit?: () => void;
  /** 이미지 input의 accept 값 */
  imageAccept?: string;
  /**
   * 붙여넣기·끌어 놓기로 들어오는 이미지 주소 검사. false인 이미지는 빼고 넣는다.
   * 없으면 검사하지 않는다. (예: 다른 사이트 이미지 주소를 막고 직접 올린 이미지만 받기)
   */
  isImageSrcAllowed?: (src: string) => boolean;
  /** 붙여넣은 이미지를 isImageSrcAllowed로 뺐을 때 호출된다(안내 문구 표시용) */
  onImageRejected?: () => void;
  id?: string;
  ariaLabel?: string;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
  disabled?: boolean;
  className?: string;
};

/** 에디터와 읽기 화면이 같은 모양으로 본문을 그리도록 공유하는 클래스 */
// 줄 높이는 px가 아닌 비율(1.625 = 16px일 때 26px)로 둔다. px로 고정하면 글자 크기를 키운
// 줄이 그 높이를 넘쳐 위 줄·툴바를 덮는다. 비율은 글자마다 자기 크기 기준으로 다시 계산된다.
export const richTextContentClass = cn(
  'text-16 leading-[1.625] break-words text-neutral-800',
  '[&_p]:my-4 [&_p]:min-h-[1em]',
  '[&_strong]:font-bold [&_em]:italic',
  '[&_ul]:my-8 [&_ul]:list-disc [&_ul]:pl-24 [&_ol]:my-8 [&_ol]:list-decimal [&_ol]:pl-24',
  '[&_a]:text-blue-600 [&_a]:underline',
  '[&_img]:my-8 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-md',
);

const DEFAULT_FEATURES: Required<RichTextEditorFeatures> = {
  bold: true,
  italic: true,
  fontFamily: false,
  fontSize: false,
  color: false,
  backgroundColor: false,
  align: false,
  list: true,
  link: true,
  image: true,
};

const ALIGNMENT_LABELS: Record<RichTextAlignment, string> = {
  left: '왼쪽 정렬',
  center: '가운데 정렬',
  right: '오른쪽 정렬',
};

/** 정렬 아이콘의 가로줄 [x1, x2] (위에서부터 4줄) */
const ALIGNMENT_LINES: Record<RichTextAlignment, [number, number][]> = {
  left: [
    [3, 17],
    [3, 12],
    [3, 17],
    [3, 12],
  ],
  center: [
    [3, 17],
    [5.5, 14.5],
    [3, 17],
    [5.5, 14.5],
  ],
  right: [
    [3, 17],
    [8, 17],
    [3, 17],
    [8, 17],
  ],
};

const ALLOWED_LINK_PROTOCOLS = ['http:', 'https:', 'mailto:'];

/**
 * 링크 입력값을 저장할 주소로 바꾼다. 쓸 수 없는 값이면 null.
 * - 'google.com'처럼 프로토콜이 없으면 https://를 붙인다
 * - http, https, mailto만 허용한다(javascript: 등 차단)
 */
const normalizeLinkUrl = (input: string): string | null => {
  const trimmed = input.trim();
  if (!trimmed || trimmed === 'https://') return null;
  const withProtocol = /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withProtocol);
    return ALLOWED_LINK_PROTOCOLS.includes(url.protocol) ? withProtocol : null;
  } catch {
    return null;
  }
};

const countImages = (editor: Editor) => {
  let count = 0;
  editor.state.doc.descendants((node) => {
    if (node.type.name === 'image') count += 1;
  });
  return count;
};

type ToolbarButtonProps = {
  label: string;
  isActive?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
};

const ToolbarButton = ({ label, isActive, disabled, onClick, children }: ToolbarButtonProps) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    aria-pressed={isActive}
    disabled={disabled}
    // 버튼을 눌러도 에디터 선택 영역이 풀리지 않게 한다
    onMouseDown={(event) => event.preventDefault()}
    onClick={onClick}
    className={cn(
      'flex h-32 min-w-32 items-center justify-center rounded-md px-8 text-14 text-neutral-700 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40',
      isActive && 'bg-neutral-200 text-neutral-900',
    )}
  >
    {children}
  </button>
);

type ToolbarSelectProps = {
  label: string;
  value: string;
  options: RichTextStyleOption[];
  disabled?: boolean;
  /** 선택지를 그 글꼴로 미리 보여 준다 (글꼴 선택용) */
  previewFont?: boolean;
  className?: string;
  onChange: (value: string) => void;
};

/** 글꼴·크기 선택. 첫 선택지('')는 서식 해제 */
const ToolbarSelect = ({
  label,
  value,
  options,
  disabled,
  previewFont,
  className,
  onChange,
}: ToolbarSelectProps) => (
  <select
    aria-label={label}
    title={label}
    value={value}
    disabled={disabled}
    onChange={(event) => onChange(event.target.value)}
    className={cn(
      'h-32 rounded-md border-1 border-neutral-200 bg-white px-6 text-13 text-neutral-700 hover:bg-neutral-50 disabled:opacity-40',
      className,
    )}
  >
    {options.map((option) => (
      <option
        key={option.value || 'default'}
        value={option.value}
        style={previewFont && option.value ? { fontFamily: option.value } : undefined}
      >
        {option.label}
      </option>
    ))}
  </select>
);

type ColorPaletteButtonProps = {
  label: string;
  value: string;
  palette: RichTextStyleOption[];
  columns: number;
  resetLabel: string;
  /** 버튼에 그릴 아이콘 (밑줄 위) */
  icon: ReactNode;
  /** 서식이 없을 때 밑줄·해제 버튼 색. 없으면 '없음'(빗금) 표시 */
  resetColor?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

/** 색이 없음을 나타내는 빗금 칸 */
const NoColorSwatch = ({ className }: { className: string }) => (
  <svg aria-hidden viewBox="0 0 16 16" className={className} preserveAspectRatio="none">
    <rect x="0.5" y="0.5" width="15" height="15" fill="#ffffff" stroke="#d4d4d4" />
    <path d="M2 14 14 2" stroke="#ef4444" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
  </svg>
);

/** 글자 색 아이콘 */
const TextColorIcon = () => <span className="text-15 leading-[16px] font-semibold">A</span>;

/** 형광펜 아이콘 (배경색) */
const HighlighterIcon = () => (
  <svg
    aria-hidden
    viewBox="0 0 24 24"
    className="size-16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 19h4L17.5 8.5a2.83 2.83 0 0 0-4-4L3 15v4" />
    <path d="m12.5 5.5 4 4" />
    <path d="m4.5 13.5 4 4" />
    <path d="M21 15v4h-8l4-4z" />
  </svg>
);

/**
 * 색 아이콘 버튼(글자 색·배경색). 누르면 아래에 색 팔레트 창이 열린다.
 * 아이콘 밑줄 색이 현재 색을 보여 준다. Esc·바깥 클릭·색 선택으로 닫힌다.
 * 모바일에서 서식 도구 줄이 가로 스크롤(overflow)이라 팔레트 창은 화면 기준(fixed)으로 띄운다.
 * 그래서 스크롤·화면 크기 변경 때는 위치가 어긋나지 않게 창을 닫는다.
 */
/** 팔레트 창과 화면 가장자리 사이 최소 간격(px) */
const PANEL_VIEWPORT_GAP = 8;

const ColorPaletteButton = ({
  label,
  value,
  palette,
  columns,
  resetLabel,
  icon,
  resetColor,
  disabled,
  onChange,
}: ColorPaletteButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  // 버튼 바로 아래에 놓고, 화면 오른쪽 끝을 넘지 않게 왼쪽 위치를 줄인다
  useLayoutEffect(() => {
    const button = buttonRef.current;
    const panel = panelRef.current;
    if (!isOpen || !button || !panel) return;
    const rect = button.getBoundingClientRect();
    const maxLeft = window.innerWidth - panel.offsetWidth - PANEL_VIEWPORT_GAP;
    panel.style.top = `${rect.bottom + 4}px`;
    panel.style.left = `${Math.max(PANEL_VIEWPORT_GAP, Math.min(rect.left, maxLeft))}px`;
    panel.style.visibility = 'visible';
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    const close = () => setIsOpen(false);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [isOpen]);

  const choose = (next: string) => {
    onChange(next);
    setIsOpen(false);
  };

  const currentLabel = palette.find((option) => option.value === value)?.label ?? resetLabel;

  return (
    <div ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${label}: ${currentLabel}`}
        title={label}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        disabled={disabled}
        // 에디터 선택 영역이 풀리지 않게 한다
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setIsOpen((open) => !open)}
        className={cn(
          'flex h-32 items-center gap-2 rounded-md px-6 text-neutral-700 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40',
          isOpen && 'bg-neutral-200',
        )}
      >
        <span className="flex flex-col items-center">
          {icon}
          {value || resetColor ? (
            <span
              aria-hidden
              className="mt-2 h-4 w-16 rounded-sm border-1 border-neutral-300"
              style={{ backgroundColor: value || resetColor }}
            />
          ) : (
            <span aria-hidden className="mt-2 h-4 w-16 rounded-sm border-1 border-neutral-300" />
          )}
        </span>
        <svg aria-hidden viewBox="0 0 20 20" className="size-12" fill="currentColor">
          <path d="M5.5 7.5 10 12l4.5-4.5z" />
        </svg>
      </button>

      {isOpen && (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-label={`${label} 팔레트`}
          className="invisible fixed z-50 w-max rounded-lg border-1 border-neutral-200 bg-white p-10 shadow-lg"
        >
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose('')}
            className={cn(
              'mb-8 flex w-full items-center gap-8 rounded-md px-6 py-4 text-13 text-neutral-700 hover:bg-neutral-100',
              !value && 'bg-neutral-100 font-semibold',
            )}
          >
            {resetColor ? (
              <span
                aria-hidden
                className="size-16 rounded-sm border-1 border-neutral-300"
                style={{ backgroundColor: resetColor }}
              />
            ) : (
              <NoColorSwatch className="size-16 rounded-sm" />
            )}
            {resetLabel}
          </button>
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 22px)` }}>
            {palette.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-label={option.label}
                title={option.label}
                aria-pressed={option.value === value}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(option.value)}
                className={cn(
                  'size-22 rounded-sm border-1 border-black/10 hover:scale-110',
                  option.value === value && 'ring-2 ring-neutral-900 ring-offset-1',
                )}
                style={{ backgroundColor: option.value }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/** 툴바 기능 묶음(중분류). 묶음 사이에 세로 구분선을 둔다 */
const ToolbarGroup = ({ label, children }: { label: string; children: ReactNode }) => (
  <div
    role="group"
    aria-label={label}
    className="flex shrink-0 items-center gap-2 border-neutral-200 not-first:ml-4 not-first:border-l-1 not-first:pl-6"
  >
    {children}
  </div>
);

const ICON_PROPS = {
  'aria-hidden': true,
  viewBox: '0 0 24 24',
  className: 'size-18',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** 링크 아이콘 (사슬) */
const LinkIcon = () => (
  <svg {...ICON_PROPS}>
    <path d="M10 14a3.5 3.5 0 0 0 5 0l4-4a3.54 3.54 0 0 0-5-5l-.5.5" />
    <path d="M14 10a3.5 3.5 0 0 0-5 0l-4 4a3.54 3.54 0 0 0 5 5l.5-.5" />
  </svg>
);

/** 링크 해제 아이콘 (끊긴 사슬) */
const UnlinkIcon = () => (
  <svg {...ICON_PROPS}>
    <path d="M17 22v-2M9 15l6-6M11 6l.46-.54a5 5 0 0 1 7.07 7.07l-.53.47" />
    <path d="m13 18-.4.53a5.07 5.07 0 0 1-7.12 0 4.97 4.97 0 0 1 0-7.07L6 11M20 17h2M2 7h2M7 2v2" />
  </svg>
);

/** 이미지 아이콘 (사진 액자) */
const ImageIcon = () => (
  <svg {...ICON_PROPS}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <circle cx="9" cy="9" r="1.5" />
    <path d="m21 15-4.5-4.5L6 21" />
  </svg>
);

/** 글머리 목록 아이콘 (점 + 줄) */
const BulletListIcon = () => (
  <svg {...ICON_PROPS}>
    <path d="M9 6h11M9 12h11M9 18h11" />
    <circle cx="4.5" cy="6" r="1" fill="currentColor" />
    <circle cx="4.5" cy="12" r="1" fill="currentColor" />
    <circle cx="4.5" cy="18" r="1" fill="currentColor" />
  </svg>
);

/** 번호 목록 아이콘 (1·2·3 + 줄) */
const OrderedListIcon = () => (
  <svg {...ICON_PROPS}>
    <path d="M11 6h9M11 12h9M11 18h9" />
    <path d="M4 4h1v4M4 8h2" strokeWidth={1.6} />
    <path d="M3.5 11a1 1 0 0 1 2 .5L3.5 14H6" strokeWidth={1.6} />
    <path d="M3.5 17h2l-1 1.2a1 1 0 1 1-1 1.3" strokeWidth={1.6} />
  </svg>
);

const AlignIcon = ({ alignment }: { alignment: RichTextAlignment }) => (
  <svg aria-hidden viewBox="0 0 20 20" className="size-16" stroke="currentColor" strokeWidth={1.8}>
    {ALIGNMENT_LINES[alignment].map(([x1, x2], index) => (
      <line
        key={index}
        x1={x1}
        x2={x2}
        y1={4 + index * 4}
        y2={4 + index * 4}
        strokeLinecap="round"
      />
    ))}
  </svg>
);

/**
 * Tiptap 기반 WYSIWYG 에디터 (web 게시판·admin CMS 공용).
 * 결과 HTML은 저장 전에 서버에서 sanitize해야 한다(AGENTS.md 절대 규칙).
 * 글자 모양·정렬은 style 속성으로 저장되므로 앱의 sanitize가 같은 선택지 값만 통과시켜야 한다.
 */
export const RichTextEditor = ({
  value,
  onChange,
  features,
  onPickImage,
  maxImages,
  onImageLimit,
  imageAccept = 'image/*',
  isImageSrcAllowed,
  onImageRejected,
  id,
  ariaLabel,
  ariaInvalid,
  ariaDescribedBy,
  disabled = false,
  className,
}: RichTextEditorProps) => {
  const enabled = { ...DEFAULT_FEATURES, ...features };
  const hasTextStyle =
    enabled.fontFamily || enabled.fontSize || enabled.color || enabled.backgroundColor;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPicking, setIsPicking] = useState(false);

  // 에디터 설정은 처음 한 번만 만들어지므로, 최신 콜백은 ref로 읽는다
  const pasteImageRef = useRef({ isImageSrcAllowed, onImageRejected });
  useEffect(() => {
    pasteImageRef.current = { isImageSrcAllowed, onImageRejected };
  }, [isImageSrcAllowed, onImageRejected]);

  /** 붙여넣은 HTML에서 허용하지 않은 이미지를 뺀다 */
  const filterPastedImages = (html: string) => {
    const { isImageSrcAllowed: isAllowed, onImageRejected: onRejected } = pasteImageRef.current;
    if (!isAllowed || !html.includes('<img')) return html;
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const rejected = [...doc.querySelectorAll('img')].filter(
      (img) => !isAllowed(img.getAttribute('src') ?? ''),
    );
    if (rejected.length === 0) return html;
    rejected.forEach((img) => img.remove());
    onRejected?.();
    return doc.body.innerHTML;
  };

  const editor = useEditor({
    // SSR 하이드레이션 불일치를 막는다 (Next.js App Router)
    immediatelyRender: false,
    editable: !disabled,
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        underline: false,
        bold: enabled.bold ? {} : false,
        italic: enabled.italic ? {} : false,
        bulletList: enabled.list ? {} : false,
        orderedList: enabled.list ? {} : false,
        listItem: enabled.list ? {} : false,
        listKeymap: enabled.list ? {} : false,
        link: enabled.link
          ? {
              openOnClick: false,
              autolink: true,
              protocols: ['http', 'https', 'mailto'],
              defaultProtocol: 'https',
              HTMLAttributes: { rel: 'noopener noreferrer nofollow', target: '_blank' },
            }
          : false,
      }),
      ...(hasTextStyle ? [TextStyle] : []),
      ...(enabled.fontFamily ? [FontFamily] : []),
      ...(enabled.fontSize ? [FontSize] : []),
      ...(enabled.color ? [Color] : []),
      ...(enabled.backgroundColor ? [BackgroundColor] : []),
      ...(enabled.align
        ? [TextAlign.configure({ types: ['paragraph'], alignments: [...RICH_TEXT_ALIGNMENTS] })]
        : []),
      ...(enabled.image ? [Image.configure({ allowBase64: true })] : []),
    ],
    content: value,
    editorProps: {
      // 붙여넣기와 HTML 끌어 놓기 모두 이 단계를 거친다
      transformPastedHTML: filterPastedImages,
      attributes: {
        ...(id ? { id } : {}),
        ...(ariaLabel ? { 'aria-label': ariaLabel } : {}),
        ...(ariaInvalid ? { 'aria-invalid': 'true' } : {}),
        ...(ariaDescribedBy ? { 'aria-describedby': ariaDescribedBy } : {}),
        'aria-multiline': 'true',
        role: 'textbox',
        class: cn('min-h-280 px-12 py-10 focus:outline-none', richTextContentClass),
      },
    },
    onUpdate: ({ editor: current }) => {
      onChange(current.isEmpty ? '' : current.getHTML());
    },
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      if (!current) return null;
      const textStyle = current.getAttributes('textStyle');
      return {
        isBold: current.isActive('bold'),
        isItalic: current.isActive('italic'),
        isBulletList: current.isActive('bulletList'),
        isOrderedList: current.isActive('orderedList'),
        isLink: current.isActive('link'),
        alignment: RICH_TEXT_ALIGNMENTS.find((alignment) =>
          current.isActive({ textAlign: alignment }),
        ),
        fontFamily: findStyleOptionValue(RICH_TEXT_FONT_FAMILIES, textStyle.fontFamily),
        fontSize: findStyleOptionValue(RICH_TEXT_FONT_SIZES, textStyle.fontSize),
        color: findStyleOptionValue(RICH_TEXT_COLORS, textStyle.color),
        backgroundColor: findStyleOptionValue(
          RICH_TEXT_BACKGROUND_COLORS,
          textStyle.backgroundColor,
        ),
        imageCount: countImages(current),
      };
    },
  });

  // 폼 reset 등으로 바깥 값이 바뀌면 에디터 내용을 맞춘다
  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? '' : editor.getHTML();
    if (value !== current) editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);

  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [editor, disabled]);

  const isImageFull = maxImages !== undefined && (state?.imageCount ?? 0) >= maxImages;
  const hasStyleGroup = enabled.fontFamily || enabled.fontSize;
  // 굵게·기울임·글자 색·배경색은 구분선 없이 한 묶음으로 둔다
  const hasDecorateGroup =
    enabled.bold || enabled.italic || enabled.color || enabled.backgroundColor;
  const hasParagraphGroup = enabled.align || enabled.list;
  const hasInsertGroup = enabled.link || (enabled.image && onPickImage);

  const handleLink = () => {
    if (!editor) return;
    if (editor.isActive('link')) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    const input = window.prompt('링크 주소를 입력해 주세요.', 'https://');
    if (input === null) return;
    const href = normalizeLinkUrl(input);
    if (!href) {
      window.alert('http, https, mailto 주소만 넣을 수 있습니다.');
      return;
    }

    if (editor.state.selection.empty) {
      // 선택한 글자가 없으면 주소 자체를 링크 글자로 넣는다
      editor
        .chain()
        .focus()
        .insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] })
        .run();
      return;
    }
    editor.chain().focus().setLink({ href }).run();
  };

  const handleImageButton = () => {
    if (isImageFull) {
      onImageLimit?.();
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // 같은 파일을 다시 고를 수 있도록 선택값을 비운다
    input.value = '';
    if (!file || !editor || !onPickImage) return;

    setIsPicking(true);
    try {
      const src = await onPickImage(file);
      if (src) editor.chain().focus().setImage({ src, alt: '' }).run();
    } finally {
      setIsPicking(false);
    }
  };

  return (
    <div
      className={cn(
        'rounded-md border-1 border-neutral-300 bg-white focus-within:border-neutral-900',
        ariaInvalid && 'border-red-500',
        disabled && 'opacity-60',
        className,
      )}
    >
      <div
        role="toolbar"
        aria-label="서식 도구"
        // 모바일: 한 줄로 두고 옆으로 밀어 본다(여러 줄로 쌓이면 구분선이 줄 맨 앞에 남는다) / md 이상: 줄바꿈
        className="flex flex-nowrap items-center gap-y-4 overflow-x-auto border-b-1 border-neutral-200 px-6 py-4 md:flex-wrap md:overflow-x-visible"
      >
        {hasDecorateGroup && (
          <ToolbarGroup label="글자 꾸미기">
            {enabled.bold && (
              <ToolbarButton
                label="굵게"
                isActive={state?.isBold}
                disabled={disabled}
                onClick={() => editor?.chain().focus().toggleBold().run()}
              >
                <span className="font-bold">A</span>
              </ToolbarButton>
            )}
            {enabled.italic && (
              <ToolbarButton
                label="기울임"
                isActive={state?.isItalic}
                disabled={disabled}
                onClick={() => editor?.chain().focus().toggleItalic().run()}
              >
                <span className="font-serif italic">I</span>
              </ToolbarButton>
            )}
            {enabled.color && (
              <ColorPaletteButton
                label="글자 색"
                value={state?.color ?? ''}
                palette={RICH_TEXT_COLOR_PALETTE}
                columns={RICH_TEXT_PALETTE_COLUMNS}
                resetLabel="기본 색"
                icon={<TextColorIcon />}
                resetColor="#262626"
                disabled={disabled}
                onChange={(next) =>
                  next
                    ? editor?.chain().focus().setColor(next).run()
                    : editor?.chain().focus().unsetColor().run()
                }
              />
            )}
            {enabled.backgroundColor && (
              <ColorPaletteButton
                label="글자 배경색"
                value={state?.backgroundColor ?? ''}
                palette={RICH_TEXT_BACKGROUND_PALETTE}
                columns={RICH_TEXT_PALETTE_COLUMNS}
                resetLabel="배경 없음"
                icon={<HighlighterIcon />}
                disabled={disabled}
                onChange={(next) =>
                  next
                    ? editor?.chain().focus().setBackgroundColor(next).run()
                    : editor?.chain().focus().unsetBackgroundColor().run()
                }
              />
            )}
          </ToolbarGroup>
        )}

        {hasStyleGroup && (
          <ToolbarGroup label="글자 모양">
            {enabled.fontFamily && (
              <ToolbarSelect
                label="글꼴"
                value={state?.fontFamily ?? ''}
                options={RICH_TEXT_FONT_FAMILIES}
                disabled={disabled}
                previewFont
                className="max-w-120"
                onChange={(next) =>
                  next
                    ? editor?.chain().focus().setFontFamily(next).run()
                    : editor?.chain().focus().unsetFontFamily().run()
                }
              />
            )}
            {enabled.fontSize && (
              <ToolbarSelect
                label="글자 크기"
                value={state?.fontSize ?? ''}
                options={RICH_TEXT_FONT_SIZES}
                disabled={disabled}
                onChange={(next) =>
                  next
                    ? editor?.chain().focus().setFontSize(next).run()
                    : editor?.chain().focus().unsetFontSize().run()
                }
              />
            )}
          </ToolbarGroup>
        )}

        {hasParagraphGroup && (
          <ToolbarGroup label="문단">
            {enabled.align &&
              RICH_TEXT_ALIGNMENTS.map((alignment) => (
                <ToolbarButton
                  key={alignment}
                  label={ALIGNMENT_LABELS[alignment]}
                  isActive={
                    state?.alignment === alignment || (!state?.alignment && alignment === 'left')
                  }
                  disabled={disabled}
                  onClick={() =>
                    alignment === 'left'
                      ? editor?.chain().focus().unsetTextAlign().run()
                      : editor?.chain().focus().setTextAlign(alignment).run()
                  }
                >
                  <AlignIcon alignment={alignment} />
                </ToolbarButton>
              ))}
            {enabled.list && (
              <>
                <ToolbarButton
                  label="글머리 목록"
                  isActive={state?.isBulletList}
                  disabled={disabled}
                  onClick={() => editor?.chain().focus().toggleBulletList().run()}
                >
                  <BulletListIcon />
                </ToolbarButton>
                <ToolbarButton
                  label="번호 목록"
                  isActive={state?.isOrderedList}
                  disabled={disabled}
                  onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                >
                  <OrderedListIcon />
                </ToolbarButton>
              </>
            )}
          </ToolbarGroup>
        )}

        {hasInsertGroup && (
          <ToolbarGroup label="삽입">
            {enabled.link && (
              <ToolbarButton
                label={state?.isLink ? '링크 해제' : '링크'}
                isActive={state?.isLink}
                disabled={disabled}
                onClick={handleLink}
              >
                {state?.isLink ? <UnlinkIcon /> : <LinkIcon />}
              </ToolbarButton>
            )}
            {enabled.image && onPickImage && (
              <>
                <ToolbarButton
                  label="이미지"
                  disabled={disabled || isPicking}
                  onClick={handleImageButton}
                >
                  {isPicking ? <span className="text-13">처리 중…</span> : <ImageIcon />}
                </ToolbarButton>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={imageAccept}
                  onChange={handleFileChange}
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden
                />
              </>
            )}
          </ToolbarGroup>
        )}

        {enabled.image && onPickImage && maxImages !== undefined && (
          <span className="ml-auto shrink-0 pr-4 pl-8 text-12 whitespace-nowrap text-neutral-500 tabular-nums">
            이미지 {state?.imageCount ?? 0}/{maxImages}
          </span>
        )}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
};

'use client';

import { useEditorState, type Editor } from '@tiptap/react';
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
import type { IconType } from '../lib/icon-types';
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
import { Icon } from './icon';
import type { RichTextEditorFeatures, RichTextEditorProps } from './rich-text-editor';

// RichTextEditor의 서식 도구 줄. 에디터 밖(@repo/ui barrel)으로는 내보내지 않는다.

const ALIGNMENT_LABELS: Record<RichTextAlignment, string> = {
  left: '왼쪽 정렬',
  center: '가운데 정렬',
  right: '오른쪽 정렬',
};

const ALIGNMENT_ICONS: Record<RichTextAlignment, IconType> = {
  left: 'align-left',
  center: 'align-center',
  right: 'align-right',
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

/** 이미지를 넣고 커서를 그 뒤 문단으로 옮긴다. 이미지가 선택된 채로 두면 다음 입력이 이미지를 지운다 */
const insertImage = (editor: Editor, src: string) =>
  editor
    .chain()
    .focus()
    .setImage({ src, alt: '' })
    .command(({ tr, state, commands }) => {
      const imageEnd = tr.selection.to;
      if (!tr.doc.resolve(imageEnd).nodeAfter?.isTextblock) {
        tr.insert(imageEnd, state.schema.nodes.paragraph!.create());
      }
      return commands.setTextSelection(imageEnd + 1);
    })
    .run();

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
      'flex h-32 min-w-32 items-center justify-center rounded-md px-8 text-14 text-text-body hover:bg-bg-subtle disabled:cursor-not-allowed disabled:opacity-40',
      isActive && 'bg-bg-page text-text-primary',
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
      'h-32 rounded-md border-1 border-border-default bg-bg-surface px-6 text-13 text-text-body hover:bg-bg-subtle disabled:opacity-40',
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

/** 색이 없음을 나타내는 빗금 칸 (흰 바탕 + 빨간 대각선) */
const NO_COLOR_LINE =
  'linear-gradient(to top right, transparent calc(50% - 0.75px), var(--color-status-error-fg) calc(50% - 0.75px), var(--color-status-error-fg) calc(50% + 0.75px), transparent calc(50% + 0.75px))';

const NoColorSwatch = ({ className }: { className: string }) => (
  <span
    aria-hidden
    className={cn('border-1 border-border-default bg-bg-surface', className)}
    style={{ backgroundImage: NO_COLOR_LINE }}
  />
);

/** 글자 색 아이콘 */
const TextColorIcon = () => <span className="text-15 leading-[16px] font-semibold">A</span>;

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
          'flex h-32 items-center gap-2 rounded-md px-6 text-text-body hover:bg-bg-subtle disabled:cursor-not-allowed disabled:opacity-40',
          isOpen && 'bg-bg-page',
        )}
      >
        <span className="flex flex-col items-center">
          {icon}
          {value || resetColor ? (
            <span
              aria-hidden
              className="mt-2 h-4 w-16 rounded-sm border-1 border-border-default"
              style={{ backgroundColor: value || resetColor }}
            />
          ) : (
            <span aria-hidden className="mt-2 h-4 w-16 rounded-sm border-1 border-border-default" />
          )}
        </span>
        <Icon type="caret-down" className="size-12" />
      </button>

      {isOpen && (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-label={`${label} 팔레트`}
          className="invisible fixed z-50 w-max rounded-lg border-1 border-border-default bg-bg-surface p-10 shadow-lg"
        >
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose('')}
            className={cn(
              'mb-8 flex w-full items-center gap-8 rounded-md px-6 py-4 text-13 text-text-body hover:bg-bg-subtle',
              !value && 'bg-bg-subtle font-semibold',
            )}
          >
            {resetColor ? (
              <span
                aria-hidden
                className="size-16 rounded-sm border-1 border-border-default"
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
                  'size-22 rounded-sm border-1 border-border-default hover:scale-110',
                  option.value === value && 'ring-2 ring-border-brand ring-offset-1',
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
    className="flex shrink-0 items-center gap-2 border-border-default not-first:ml-4 not-first:border-l-1 not-first:pl-6"
  >
    {children}
  </div>
);

type RichTextToolbarProps = Pick<
  RichTextEditorProps,
  'onPickImage' | 'maxImages' | 'onImageLimit' | 'imageAccept' | 'maxLength' | 'onTextLimit'
> & {
  editor: Editor | null;
  /** 기본값을 채운 기능 목록 */
  enabled: Required<RichTextEditorFeatures>;
  disabled: boolean;
};

export const RichTextToolbar = ({
  editor,
  enabled,
  disabled,
  onPickImage,
  maxImages,
  onImageLimit,
  imageAccept,
  maxLength,
  onTextLimit,
}: RichTextToolbarProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPicking, setIsPicking] = useState(false);

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      if (!current) return null;
      const textStyle = current.getAttributes('textStyle');
      return {
        isBold: current.isActive('bold'),
        isItalic: current.isActive('italic'),
        isHeading2: current.isActive('heading', { level: 2 }),
        isHeading3: current.isActive('heading', { level: 3 }),
        isBlockquote: current.isActive('blockquote'),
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

  const isImageFull = maxImages !== undefined && (state?.imageCount ?? 0) >= maxImages;
  const hasStyleGroup = enabled.fontFamily || enabled.fontSize;
  // 굵게·기울임·글자 색·배경색은 구분선 없이 한 묶음으로 둔다
  const hasDecorateGroup =
    enabled.bold || enabled.italic || enabled.color || enabled.backgroundColor;
  const hasParagraphGroup = enabled.heading || enabled.blockquote || enabled.align || enabled.list;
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
    // 이미지도 1자로 세므로 본문이 가득 차면 올리기 전에 막는다(올린 뒤 못 넣으면 R2에 파일만 남는다)
    if (maxLength && editor && editor.storage.characterCount.characters() >= maxLength) {
      onTextLimit?.();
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
      if (src) insertImage(editor, src);
    } finally {
      setIsPicking(false);
    }
  };

  return (
    <div
      role="toolbar"
      aria-label="서식 도구"
      // 모바일: 한 줄로 두고 옆으로 밀어 본다(여러 줄로 쌓이면 구분선이 줄 맨 앞에 남는다) / md 이상: 줄바꿈
      // relative: 숨긴 파일 입력칸(absolute)이 스크롤 영역 밖으로 나가 화면을 넓히지 않게 한다
      className="relative flex flex-nowrap items-center gap-y-4 overflow-x-auto border-b-1 border-border-default px-6 py-4 md:flex-wrap md:overflow-x-visible"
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
              resetColor="var(--color-text-body)"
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
              icon={<Icon type="highlighter" className="size-16" />}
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
          {enabled.heading && (
            <>
              <ToolbarButton
                label="제목 H2"
                isActive={state?.isHeading2}
                disabled={disabled}
                onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
              >
                H2
              </ToolbarButton>
              <ToolbarButton
                label="제목 H3"
                isActive={state?.isHeading3}
                disabled={disabled}
                onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
              >
                H3
              </ToolbarButton>
            </>
          )}
          {enabled.blockquote && (
            <ToolbarButton
              label="인용"
              isActive={state?.isBlockquote}
              disabled={disabled}
              onClick={() => editor?.chain().focus().toggleBlockquote().run()}
            >
              인용
            </ToolbarButton>
          )}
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
                <Icon type={ALIGNMENT_ICONS[alignment]} className="size-16" />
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
                <Icon type="list-bullet" className="size-18" />
              </ToolbarButton>
              <ToolbarButton
                label="번호 목록"
                isActive={state?.isOrderedList}
                disabled={disabled}
                onClick={() => editor?.chain().focus().toggleOrderedList().run()}
              >
                <Icon type="list-ordered" className="size-18" />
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
              <Icon type={state?.isLink ? 'unlink' : 'link'} className="size-18" />
            </ToolbarButton>
          )}
          {enabled.image && onPickImage && (
            <>
              <ToolbarButton
                label="이미지"
                disabled={disabled || isPicking}
                onClick={handleImageButton}
              >
                {isPicking ? (
                  <span className="text-13">처리 중…</span>
                ) : (
                  <Icon type="image" className="size-18" />
                )}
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
        <span className="ml-auto shrink-0 pr-4 pl-8 text-12 whitespace-nowrap text-text-secondary tabular-nums">
          이미지 {state?.imageCount ?? 0}/{maxImages}
        </span>
      )}
    </div>
  );
};

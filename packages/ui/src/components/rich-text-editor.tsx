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
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useRef } from 'react';

import { cn } from '../lib/cn';
import { RICH_TEXT_ALIGNMENTS } from '../lib/rich-text-style-options';
import { RichTextToolbar } from './rich-text-toolbar';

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
  /** 포커스가 에디터(툴바 포함) 밖으로 나갈 때 호출된다(폼 onBlur 검증용) */
  onBlur?: () => void;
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
  // CMS 에디터의 제목(H2·H3)·인용 (09번 "서식 그대로 표시")
  '[&_h2]:mt-24 [&_h2]:mb-8 [&_h2]:text-24 [&_h2]:font-bold',
  '[&_h3]:mt-20 [&_h3]:mb-8 [&_h3]:text-20 [&_h3]:font-bold',
  '[&_blockquote]:my-12 [&_blockquote]:border-l-4 [&_blockquote]:border-border-default [&_blockquote]:pl-16 [&_blockquote]:text-text-secondary',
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

/**
 * Tiptap 기반 WYSIWYG 에디터 (web 게시판·admin CMS 공용).
 * 결과 HTML은 저장 전에 서버에서 sanitize해야 한다(AGENTS.md 절대 규칙).
 * 글자 모양·정렬은 style 속성으로 저장되므로 앱의 sanitize가 같은 선택지 값만 통과시켜야 한다.
 */
export const RichTextEditor = ({
  value,
  onChange,
  onBlur,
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

  // 폼 reset 등으로 바깥 값이 바뀌면 에디터 내용을 맞춘다
  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? '' : editor.getHTML();
    if (value !== current) editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);

  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [editor, disabled]);

  return (
    <div
      className={cn(
        'rounded-md border-1 border-neutral-300 bg-white focus-within:border-neutral-900',
        ariaInvalid && 'border-red-500',
        disabled && 'opacity-60',
        className,
      )}
      // Tiptap onBlur는 본문에서만 오므로, 툴바 선택 상자에서 밖으로 나갈 때도 잡으려고 감싼 div에서 받는다
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return;
        onBlur?.();
      }}
    >
      <RichTextToolbar
        editor={editor}
        enabled={enabled}
        disabled={disabled}
        onPickImage={onPickImage}
        maxImages={maxImages}
        onImageLimit={onImageLimit}
        imageAccept={imageAccept}
      />
      <EditorContent editor={editor} />
    </div>
  );
};

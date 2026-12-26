import type { Editor } from '@tiptap/react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { RichTextEditor, type RichTextEditorFeatures } from './rich-text-editor';

// 제목·인용은 켠 화면에서만 보이고, 누르면 그 태그로 저장되는지 확인한다
let container: HTMLDivElement;
let root: Root;
const onChange = vi.fn();

const render = (features?: RichTextEditorFeatures, value = '<p>본문</p>') =>
  act(async () =>
    root.render(<RichTextEditor value={value} onChange={onChange} features={features} />),
  );
const button = (label: string) =>
  container.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에 없는 함수. 에디터가 포커스할 때 커서 위치를 재려고 부른다
  Range.prototype.getClientRects = () => [new DOMRect(0, 0, 1, 1)] as unknown as DOMRectList;
});
beforeEach(() => {
  onChange.mockClear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('RichTextEditor 제목·인용', () => {
  it('기본값은 꺼져 있어 버튼이 없다 (게시판)', async () => {
    await render();
    expect(button('굵게')).not.toBeNull();
    expect(button('제목 H2')).toBeNull();
    expect(button('제목 H3')).toBeNull();
    expect(button('인용')).toBeNull();
  });

  // Tiptap은 이어서 쓸 수 있게 제목·인용·목록 뒤에 빈 문단을 붙인다
  it.each([
    ['제목 H2', '<h2>본문</h2><p></p>'],
    ['제목 H3', '<h3>본문</h3><p></p>'],
    ['인용', '<blockquote><p>본문</p></blockquote><p></p>'],
  ])('%s 버튼을 누르면 %s로 저장한다', async (label, html) => {
    await render({ heading: true, blockquote: true });
    await act(async () => button(label)!.click());
    expect(onChange).toHaveBeenLastCalledWith(html);
    expect(button(label)!.getAttribute('aria-pressed')).toBe('true');
  });

  it('제목도 정렬할 수 있다', async () => {
    await render({ heading: true, align: true }, '<h2>제목</h2>');
    await act(async () => button('가운데 정렬')!.click());
    expect(onChange).toHaveBeenLastCalledWith('<h2 style="text-align: center;">제목</h2><p></p>');
  });
});

// 바깥에서 받은 새 값이 실행 취소 기록에 남으면, Ctrl+Z 한 번에 옛 본문이 돌아와 그대로 저장될 수 있다
describe('RichTextEditor 실행 취소', () => {
  type EditorElement = HTMLElement & {
    editor: {
      commands: {
        undo: () => boolean;
        redo: () => boolean;
        insertContentAt: (position: number, text: string) => boolean;
        deleteRange: (range: { from: number; to: number }) => boolean;
      };
    };
  };
  const editorElement = () => container.querySelector<EditorElement>('.ProseMirror')!;
  const text = () => editorElement().textContent;
  const run = (command: (commands: EditorElement['editor']['commands']) => void) =>
    act(async () => command(editorElement().editor.commands));
  const pressUndo = () =>
    act(async () => {
      editorElement().dispatchEvent(
        new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true, cancelable: true }),
      );
    });

  it('새 값으로 바뀐 뒤 Ctrl+Z를 눌러도 새 본문이 남는다', async () => {
    await render(undefined, '<p>옛 본문</p>');
    await render(undefined, '<p>새 본문</p>');
    // 에디터가 처음 열릴 때도 한 번 불린다
    onChange.mockClear();
    await pressUndo();
    expect(text()).toBe('새 본문');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('새 값으로 바뀐 뒤 쓴 내용만 되돌리고 옛 본문으로 가지 않는다', async () => {
    await render(undefined, '<p>옛 본문</p>');
    await render(undefined, '<p>새 본문</p>');
    await run((commands) => commands.insertContentAt(1, '추가 '));
    expect(text()).toBe('추가 새 본문');
    await pressUndo();
    expect(text()).toBe('새 본문');
    await pressUndo();
    expect(text()).toBe('새 본문');
  });

  it.each([
    ['쓴', (commands: EditorElement['editor']['commands']) => commands.insertContentAt(1, '추가 ')],
    [
      '지운',
      (commands: EditorElement['editor']['commands']) => commands.deleteRange({ from: 1, to: 3 }),
    ],
  ])(
    '%s 내용을 되돌린 뒤 새 값이 오면 다시 실행·되돌리기를 해도 새 본문이 남는다',
    async (_, edit) => {
      await render(undefined, '<p>옛 본문</p>');
      await run(edit);
      await pressUndo();
      expect(text()).toBe('옛 본문');
      await render(undefined, '<p>새 본문</p>');

      await run((commands) => commands.redo());
      expect(text()).toBe('새 본문');
      await pressUndo();
      await pressUndo();
      expect(text()).toBe('새 본문');
    },
  );

  it('새 값이 오지 않으면 쓴 내용을 되돌리고 다시 실행할 수 있다', async () => {
    await render(undefined, '<p>본문</p>');
    await run((commands) => commands.insertContentAt(1, '추가 '));
    await pressUndo();
    expect(text()).toBe('본문');
    await run((commands) => commands.redo());
    expect(text()).toBe('추가 본문');
  });
});

describe('RichTextEditor 이미지 넣기', () => {
  const pickImage = async (src: string) => {
    onPickImage.mockResolvedValueOnce(src);
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    Object.defineProperty(input, 'files', { value: [new File([''], 'a.png')], configurable: true });
    await act(async () => input.dispatchEvent(new Event('change', { bubbles: true })));
  };
  const onPickImage = vi.fn<(file: File) => Promise<string | null>>();
  const renderWithImage = (value: string) =>
    act(async () =>
      root.render(
        <RichTextEditor
          value={value}
          onChange={onChange}
          features={{ image: true }}
          onPickImage={onPickImage}
        />,
      ),
    );
  // 사용자가 글자를 치는 것처럼 지금 선택된 곳에 넣는다
  const typeText = (text: string) => {
    const { editor } = container.querySelector<HTMLElement & { editor: Editor }>('.tiptap')!;
    act(() => editor.view.dispatch(editor.state.tr.insertText(text)));
  };
  const tags = () => {
    const html = document.createElement('div');
    html.innerHTML = onChange.mock.lastCall![0];
    return [...html.children].map((el) => el.getAttribute('src') ?? el.textContent);
  };

  it('이미지를 넣고 바로 글자를 쓰면 이미지 뒤에 이어진다', async () => {
    await renderWithImage('<p></p>');
    await pickImage('/a.png');
    typeText('설명');
    expect(tags().filter(Boolean)).toEqual(['/a.png', '설명']);
  });

  it('이미지를 이어서 넣으면 모두 남는다', async () => {
    await renderWithImage('<p></p>');
    await pickImage('/a.png');
    await pickImage('/b.png');
    await pickImage('/c.png');
    expect(tags().filter(Boolean)).toEqual(['/a.png', '/b.png', '/c.png']);
  });

  it('바로 뒤에 다른 이미지가 있어도 글자가 그 이미지를 지우지 않는다', async () => {
    await renderWithImage('<p></p><img src="/b.png">');
    await pickImage('/a.png');
    typeText('설명');
    expect(tags().filter(Boolean)).toEqual(['/a.png', '설명', '/b.png']);
  });
});

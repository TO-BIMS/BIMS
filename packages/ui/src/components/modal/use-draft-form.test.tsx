import { act, StrictMode, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { TextField } from '../text-field';
import { ModalTemplate } from './modal-template';
import { useDraftForm, type FormDrafts, type FormDraftState } from './use-draft-form';
import { useModal } from './use-modal';

type Values = { title: string; memo: string };
type FormProps = { id: string; server: Values; drafts: FormDraftState; onClose: () => void };

const Form = ({ id, server, drafts, onClose }: FormProps) => {
  const { control, draftNotice, discardDraft } = useDraftForm<Values>({
    drafts,
    draftKey: id,
    defaultValues: server,
  });
  const save = () => {
    discardDraft();
    onClose();
  };
  return (
    <ModalTemplate title="폼" actions={<button onClick={save}>저장</button>}>
      {draftNotice}
      <TextField control={control} name="title" label="제목" />
      <TextField control={control} name="memo" label="메모" />
    </ModalTemplate>
  );
};

const Page = ({ id, server }: { id: string; server: Values }) => {
  const drafts = useState<FormDrafts>({});
  const { open, modal } = useModal((close) => (
    <Form id={id} server={server} drafts={drafts} onClose={close} />
  ));
  return (
    <>
      <button onClick={open}>열기</button>
      {modal}
    </>
  );
};

const SERVER: Values = { title: '제목', memo: '메모' };

let container: HTMLDivElement;
let root: Root;

const show = (id: string, server = SERVER) =>
  act(async () =>
    root.render(
      <StrictMode>
        <Page id={id} server={server} />
      </StrictMode>,
    ),
  );
const dialog = () => document.querySelector('dialog')!;
const open = () => act(async () => container.querySelector('button')!.click());
const close = () => act(async () => void dialog().dispatchEvent(new Event('close')));
const clickInDialog = (name: string) =>
  act(async () =>
    [...dialog().querySelectorAll('button')].find((b) => b.textContent === name)!.click(),
  );
const field = (name: string) => dialog().querySelector<HTMLInputElement>(`[name="${name}"]`)!;
const fill = (name: string, value: string) =>
  act(async () => {
    // React가 입력을 알아채도록 원래 setter로 넣는다
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
      field(name),
      value,
    );
    field(name).dispatchEvent(new Event('input', { bubbles: true }));
  });
const values = () => [field('title').value, field('memo').value];
const hasNotice = () => dialog().textContent!.includes('작성하던 내용을 불러왔습니다.');

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 showModal이 없다
  HTMLDialogElement.prototype.showModal ??= vi.fn();
});
beforeEach(() => {
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('useDraftForm', () => {
  it('대상마다 따로 기억한다', async () => {
    await show('A');
    await open();
    await fill('title', 'A 내용');
    await close();
    await show('B');
    await open();
    expect(values()).toEqual(['제목', '메모']);
    expect(hasNotice()).toBe(false);
    await close();
    await show('A');
    await open();
    expect(values()).toEqual(['A 내용', '메모']);
    expect(hasNotice()).toBe(true);
  });

  it('바꾼 칸만 새 서버 값 위에 덮고, 서버 값과 같아졌으면 안내하지 않는다', async () => {
    await show('A');
    await open();
    await fill('title', '새 제목');
    await close();
    await show('A', { title: '제목', memo: '새 서버 메모' });
    await open();
    expect(values()).toEqual(['새 제목', '새 서버 메모']);
    await close();
    await show('A', { title: '새 제목', memo: '메모' });
    await open();
    expect(hasNotice()).toBe(false);
  });

  it('"처음부터 다시 작성"은 서버 값으로 되돌리고 기억한 값도 지운다', async () => {
    await show('A');
    await open();
    await fill('title', '새 제목');
    await close();
    await open();
    await clickInDialog('처음부터 다시 작성');
    expect(values()).toEqual(['제목', '메모']);
    expect(hasNotice()).toBe(false);
    await close();
    await open();
    expect(hasNotice()).toBe(false);
  });

  it('저장에 성공하면 기억하지 않는다', async () => {
    await show('A');
    await open();
    await fill('title', '새 제목');
    await clickInDialog('저장');
    await open();
    expect(values()).toEqual(['제목', '메모']);
    expect(hasNotice()).toBe(false);
  });
});

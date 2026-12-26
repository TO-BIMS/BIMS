import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ClickGuard } from './click-guard';

let container: HTMLDivElement;
let root: Root;
const find = <T extends HTMLElement>(selector: string) => container.querySelector<T>(selector)!;
/** 누르고, 기본 동작(초점 이동)이 막혔는지 돌려준다 */
const press = (element: HTMLElement, init: MouseEventInit = {}) =>
  !element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, ...init }));

beforeEach(async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await act(async () =>
    root.render(
      <>
        <ClickGuard />
        <input name="email" />
        <button type="button">저장</button>
        <button type="button" name="toolbar" onMouseDown={(event) => event.preventDefault()} />
        <label htmlFor="agree">동의</label>
        <input id="agree" type="checkbox" />
        <p>본문</p>
        <label>
          상태
          <select />
        </label>
        <label>
          시작일
          <input type="date" />
        </label>
      </>,
    ),
  );
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('ClickGuard', () => {
  it('입력칸에서 버튼을 누르는 동안 초점을 두고, 클릭하면 버튼으로 옮긴다', () => {
    find('input').focus();
    expect(press(find('button'))).toBe(true);
    expect(document.activeElement).toBe(find('input'));
    find('button').click();
    expect(document.activeElement).toBe(find('button'));
  });

  it('라벨을 누르면 연결된 칸으로 옮긴다', () => {
    find('input').focus();
    expect(press(find('label'))).toBe(true);
    find('label').click();
    expect(document.activeElement).toBe(find('#agree'));
  });

  it('초점이 없거나, 누를 것이 아니거나, 오른쪽 버튼이면 막지 않는다', () => {
    expect(press(find('button'))).toBe(false);
    find('input').focus();
    expect(press(find('p'))).toBe(false);
    expect(press(find('button'), { button: 2 })).toBe(false);
  });

  it('라벨 안의 선택 상자와 입력칸은 눌러야 열리므로 막지 않는다', () => {
    find('input').focus();
    expect(press(find('select'))).toBe(false);
    expect(press(find('input[type=date]'))).toBe(false);
  });

  it('초점을 직접 다루는 버튼은 클릭해도 초점을 옮기지 않는다', () => {
    find('input').focus();
    press(find('[name=toolbar]'));
    find('[name=toolbar]').click();
    expect(document.activeElement).toBe(find('input'));
  });
});

import { afterEach, describe, expect, it } from 'vitest';

import { getModalRoot } from './get-modal-root';

describe('getModalRoot', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('처음 부르면 body 끝에 modal-root를 만들어 돌려준다', () => {
    const root = getModalRoot();
    expect(root.id).toBe('modal-root');
    expect(document.body.lastElementChild).toBe(root);
  });

  it('다시 부르면 새로 만들지 않고 같은 자리를 돌려준다', () => {
    const first = getModalRoot();
    expect(getModalRoot()).toBe(first);
    expect(document.querySelectorAll('#modal-root')).toHaveLength(1);
  });
});

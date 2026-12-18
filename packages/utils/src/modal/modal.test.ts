import { afterEach, describe, expect, it, vi } from 'vitest';

import { getModalRoot } from './get-modal-root';

// utils 테스트는 node 환경이라 getModalRoot가 쓰는 document 기능만 흉내 낸다
const stubDocument = () => {
  const byId = new Map<string, { id: string }>();
  const append = vi.fn((element: { id: string }) => byId.set(element.id, element));
  vi.stubGlobal('document', {
    getElementById: (id: string) => byId.get(id) ?? null,
    createElement: () => ({ id: '' }),
    body: { append },
  });
  return append;
};

describe('getModalRoot', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('처음 부르면 body 끝에 modal-root를 만들어 돌려준다', () => {
    const append = stubDocument();
    const root = getModalRoot();
    expect(root.id).toBe('modal-root');
    expect(append).toHaveBeenCalledTimes(1);
  });

  it('다시 부르면 새로 만들지 않고 같은 자리를 돌려준다', () => {
    const append = stubDocument();
    const first = getModalRoot();
    expect(getModalRoot()).toBe(first);
    expect(append).toHaveBeenCalledTimes(1);
  });
});

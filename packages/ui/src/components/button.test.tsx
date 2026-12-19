import { buttonVariants } from './button';

describe('buttonVariants', () => {
  it('link 모양은 size의 높이·여백·글자 크기를 남기지 않는다', () => {
    const classes = buttonVariants({ variant: 'link', size: 'xl' }).split(' ');
    expect(classes).toEqual(expect.arrayContaining(['h-auto', 'p-0', 'text-14', 'text-text-link']));
    expect(classes).not.toContain('h-52');
    expect(classes).not.toContain('px-20');
    expect(classes).not.toContain('text-16');
  });

  it('className으로 준 값이 기본값을 이긴다', () => {
    const classes = buttonVariants({ className: 'h-60' }).split(' ');
    expect(classes).toContain('h-60');
    expect(classes).not.toContain('h-46');
  });
});

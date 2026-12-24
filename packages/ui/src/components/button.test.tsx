import { buttonVariants } from './button';

describe('buttonVariants', () => {
  it('link 모양은 size의 높이·여백·글자 크기를 남기지 않는다', () => {
    const classes = buttonVariants({ variant: 'link', size: 'xl' }).split(' ');
    expect(classes).toEqual(expect.arrayContaining(['h-auto', 'p-0', 'text-14', 'text-text-link']));
    expect(classes).not.toContain('h-52');
    expect(classes).not.toContain('px-24');
    expect(classes).not.toContain('text-16');
  });

  it('link 모양은 줄 높이 18로 Draft 높이에 맞춘다', () => {
    for (const variant of ['link', 'linkDanger'] as const) {
      expect(buttonVariants({ variant, size: 'xl' }).split(' ')).toContain('leading-[18px]');
    }
  });

  it('목록용 크기는 너비가 고정이고 좌우 여백이 없다', () => {
    const classes = buttonVariants({ variant: 'secondary', size: 'table' });
    expect(classes.split(' ')).toContain('w-80');
    expect(classes).not.toContain('px-');
    expect(buttonVariants({ variant: 'link', size: 'table' }).split(' ')).not.toContain('w-80');
  });

  it('className으로 준 값이 기본값을 이긴다', () => {
    const classes = buttonVariants({ className: 'h-60' }).split(' ');
    expect(classes).toContain('h-60');
    expect(classes).not.toContain('h-46');
  });
});

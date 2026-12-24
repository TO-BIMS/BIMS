import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';

import { cn } from '../lib/cn';

const solidDisabled = 'disabled:bg-bg-disabled disabled:text-text-secondary';
const outlineDisabled =
  'disabled:border-border-default disabled:bg-bg-subtle disabled:text-text-disabled';
const linkBase =
  'h-auto w-auto p-0 text-14 leading-[18px] hover:underline disabled:text-text-disabled';

const buttonStyles = cva(
  'inline-flex items-center justify-center gap-6 rounded-[10px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-brand disabled:pointer-events-none',
  {
    variants: {
      // link 모양이 높이·여백을 지울 수 있게 size를 variant보다 먼저 둔다
      size: {
        xl: 'h-52 px-24 text-16',
        lg: 'h-46 px-20 text-15',
        md: 'h-40 px-16 text-14',
        sm: 'h-34 px-12 text-13',
        // 목록 표의 버튼. 글자 수와 상관없이 너비가 같다
        table: 'h-34 w-80 text-13 whitespace-nowrap',
      },
      variant: {
        primary: `bg-action-primary text-text-inverse hover:bg-action-primary-hover ${solidDisabled}`,
        outline: `border-1 border-border-default bg-bg-surface text-text-primary hover:bg-bg-subtle ${outlineDisabled}`,
        secondary: `border-1 border-action-secondary bg-bg-surface text-text-link hover:bg-bg-brand-subtle ${outlineDisabled}`,
        danger: `bg-status-error-fg text-text-inverse hover:opacity-90 ${solidDisabled}`,
        // SPEC: PM 결정(2026-12-25) 삭제 버튼은 테두리도 빨간색
        dangerOutline: `border-1 border-status-error-fg bg-bg-surface text-status-error-fg hover:bg-bg-subtle ${outlineDisabled}`,
        link: `text-text-link ${linkBase}`,
        linkDanger: `text-status-error-fg ${linkBase}`,
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'lg',
    },
  },
);

type ButtonStyleProps = VariantProps<typeof buttonStyles>;

/** 버튼 모양 클래스. 링크는 `<Link className={buttonVariants({ variant: 'outline' })}>`로 쓴다 */
export const buttonVariants = ({
  className,
  ...styles
}: ButtonStyleProps & { className?: string }) => cn(buttonStyles(styles), className);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyleProps;

/** 비활성 모양은 variant가 아니라 `disabled` 속성으로 나온다 */
export const Button = ({ className, variant, size, type = 'button', ...props }: ButtonProps) => (
  <button type={type} className={buttonVariants({ variant, size, className })} {...props} />
);

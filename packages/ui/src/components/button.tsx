import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';

import { cn } from '../lib/cn';

const solidDisabled = 'disabled:bg-bg-page disabled:text-text-secondary';
const outlineDisabled =
  'disabled:border-border-default disabled:bg-bg-subtle disabled:text-text-disabled';
const linkBase = 'h-auto p-0 text-14 hover:underline disabled:text-text-disabled';

const buttonStyles = cva(
  'inline-flex items-center justify-center gap-6 rounded-[10px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-brand disabled:pointer-events-none',
  {
    variants: {
      // link 모양이 높이·여백을 지울 수 있게 size를 variant보다 먼저 둔다
      size: {
        xl: 'h-52 px-20 text-16',
        lg: 'h-50 px-20 text-15',
        md: 'h-46 px-20 text-15',
        sm: 'h-44 px-20 text-15',
        xs: 'h-40 px-16 text-14',
      },
      variant: {
        primary: `bg-action-primary text-text-inverse hover:bg-action-primary-hover ${solidDisabled}`,
        outline: `border-1 border-border-default bg-bg-surface text-text-primary hover:bg-bg-subtle ${outlineDisabled}`,
        outlinePrimary: `border-1 border-action-secondary bg-bg-surface text-text-link hover:bg-bg-brand-subtle ${outlineDisabled}`,
        dark: `bg-action-dark text-text-inverse hover:opacity-90 ${solidDisabled}`,
        danger: `bg-status-error-fg text-text-inverse hover:opacity-90 ${solidDisabled}`,
        dangerOutline: `border-1 border-border-default bg-bg-surface text-status-error-fg hover:bg-bg-subtle ${outlineDisabled}`,
        link: `text-text-link ${linkBase}`,
        linkDanger: `text-status-error-fg ${linkBase}`,
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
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

import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';

import { cn } from '../lib/cn';

// 예시 컴포넌트. 실제 색·크기는 Figma Variables가 나온 뒤 PM이 채운다.
// 숫자 클래스는 px 단위 (h-40 = 40px, px-16 = 16px, text-14 = 14px)
export const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-neutral-900 text-white hover:bg-neutral-700',
        secondary: 'border-1 border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100',
        ghost: 'bg-transparent text-neutral-900 hover:bg-neutral-100',
      },
      size: {
        sm: 'h-32 px-12 text-14',
        md: 'h-40 px-16 text-16',
        lg: 'h-48 px-24 text-18',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export const Button = ({ className, variant, size, type = 'button', ...props }: ButtonProps) => (
  <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
);

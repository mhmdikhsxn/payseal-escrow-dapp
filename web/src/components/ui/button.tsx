import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-xs font-medium transition disabled:pointer-events-none disabled:opacity-45 cursor-pointer',
  {
    variants: {
      variant: {
        primary: 'btn-primary',
        secondary:
          'border border-white/15 bg-white/5 text-white hover:bg-white/10',
        outline:
          'border border-white/10 text-zinc-300 hover:bg-white/5 hover:text-white',
        ghost: 'text-zinc-400 hover:text-white hover:bg-white/5',
        danger:
          'border border-red-500/30 text-red-300 hover:bg-red-500/10',
        dangerSolid:
          'bg-red-500 text-white font-semibold hover:bg-red-400',
        emerald:
          'bg-emerald-500 text-obsidian font-semibold border border-emerald-400 hover:bg-emerald-400',
        purple:
          'bg-purple-500 hover:bg-purple-400 text-white font-semibold',
      },
      size: {
        sm: 'px-3 py-1.5 text-xs rounded-lg',
        md: 'px-4 py-2 text-xs rounded-xl',
        lg: 'px-6 py-3 text-sm rounded-xl',
        icon: 'p-1.5 rounded-lg',
      },
    },
    defaultVariants: {
      variant: 'outline',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = 'Button';

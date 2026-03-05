import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ink-900 disabled:pointer-events-none disabled:opacity-60 ring-offset-paper-50',
  {
    variants: {
      variant: {
        default: 'bg-ink-900 text-paper-50 hover:bg-ink-800',
        outline: 'border border-ink-900/20 bg-transparent text-ink-900 hover:border-ink-900/40',
        ghost: 'bg-transparent text-ink-900 hover:bg-ink-900/10',
        accent: 'bg-civic-600 text-paper-50 hover:bg-civic-700',
      },
      size: {
        default: 'h-10 px-5',
        sm: 'h-9 px-4 text-xs',
        lg: 'h-12 px-6 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  );
});
Button.displayName = 'Button';

export { Button, buttonVariants };

import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border border-transparent px-3 py-1 text-xs font-semibold uppercase tracking-wide',
  {
    variants: {
      variant: {
        default: 'bg-ink-900 text-paper-50',
        accent: 'bg-civic-600 text-paper-50',
        outline: 'border-ink-900/20 text-ink-900',
        warning: 'bg-signal-600 text-paper-50',
        muted: 'bg-ink-900/10 text-ink-800',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };

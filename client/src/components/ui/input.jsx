import * as React from 'react';
import { cn } from '../../lib/utils';

const Input = React.forwardRef(({ className, type, ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(
      'flex h-11 w-full rounded-2xl border border-ink-900/15 bg-paper-50/80 px-4 text-sm text-ink-900 shadow-frame placeholder:text-ink-700/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-900/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-50',
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export { Input };

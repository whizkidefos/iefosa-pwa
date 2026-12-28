'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  const navButton = cn(buttonVariants({ variant: 'outline' }), 'h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100');
  return (
    <DayPicker showOutsideDays={showOutsideDays} className={cn('p-3 relative', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row gap-4',
        month: 'space-y-4',
        month_caption: 'flex justify-center pt-1 relative items-center h-7',
        caption_label: 'text-sm font-medium',
        nav: 'absolute top-3 inset-x-3 flex justify-between z-10',
        button_previous: navButton,
        button_next: navButton,
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday: 'text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]',
        week: 'flex w-full mt-2',
        day: 'h-9 w-9 text-center text-sm p-0 relative',
        day_button: cn(buttonVariants({ variant: 'ghost' }), 'h-9 w-9 p-0 font-normal aria-selected:opacity-100'),
        selected: 'bg-primary text-primary-foreground rounded-md',
        today: 'bg-accent text-accent-foreground',
        outside: 'text-muted-foreground opacity-50',
        disabled: 'text-muted-foreground opacity-50',
        range_middle: 'bg-accent text-accent-foreground',
        range_end: 'rounded-r-md',
        range_start: 'rounded-l-md',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{ Chevron: ({ orientation, className }) => {
        const Icon = { left: ChevronLeft, right: ChevronRight, down: ChevronDown, up: ChevronUp }[orientation || 'left'];
        return <Icon className={cn('h-4 w-4', className)} />;
      } }}
      {...props}
    />
  );
}
Calendar.displayName = 'Calendar';

export { Calendar };

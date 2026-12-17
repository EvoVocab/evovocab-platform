import { Badge, Button, Checkbox, Popover, PopoverContent, PopoverTrigger } from '@/components/ui';
import { ChevronDown } from 'lucide-react';

function MultiSelectFilter<T extends string | number>({
  label,
  mobileLabel,
  options,
  selected,
  onChange,
}: {
  label: string;
  mobileLabel?: string;
  options: Array<{ value: T; label: string }>;
  selected: Array<T>;
  onChange: (next: Array<T>) => void;
}) {
  const toggleValue = (value: T) => {
    if (selected.includes(value)) {
      onChange(selected.filter((item) => item !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            className="h-9 w-full justify-between px-2.5 text-xs font-normal sm:px-3 sm:text-sm"
            type="button"
            variant="outline"
          >
            <span className="truncate">
              {mobileLabel ? (
                <>
                  <span className="sm:hidden">{mobileLabel}</span>
                  <span className="hidden sm:inline">{label}</span>
                </>
              ) : (
                label
              )}
            </span>
            <span className="ml-1 flex shrink-0 items-center gap-1">
              {selected.length > 0 && (
                <Badge className="h-4.5 px-1.5 text-[11px]" variant="secondary">
                  {selected.length}
                </Badge>
              )}
              <ChevronDown className="text-muted-foreground size-3.5 shrink-0 sm:size-4" />
            </span>
          </Button>
        }
      />
      <PopoverContent align="start" className="w-56 p-2">
        <div className="flex max-h-60 flex-col gap-1 overflow-y-auto">
          {options.map((opt) => {
            const checked = selected.includes(opt.value);
            return (
              <label
                key={String(opt.value)}
                className="hover:bg-accent flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => {
                    toggleValue(opt.value);
                  }}
                />
                <span className="truncate">{opt.label}</span>
              </label>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export { MultiSelectFilter };

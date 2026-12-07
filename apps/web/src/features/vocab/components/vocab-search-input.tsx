import { useState, useRef } from 'react';
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  InputGroupButton,
  Badge,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Command,
  CommandList,
  CommandGroup,
  CommandItem,
  CommandEmpty,
  CommandSeparator,
  CommandShortcut,
  ScrollArea,
  Skeleton,
  cn,
} from '@evovocab/ui';
import { Search, X, Loader2, ArrowUpRight } from 'lucide-react';
import type { Vocabulary } from '@evovocab/shared-api';

type VocabLookupInputProps = {
  suggestions?: Array<Vocabulary>;
  isLoading?: boolean;
  onLookupChange: (query: string) => void;
  onSelectWord: (item: Vocabulary) => void;
  className?: string;
};

export const VocabSearchInput = ({
  suggestions = [],
  isLoading = false,
  onLookupChange,
  onSelectWord,
  className,
}: VocabLookupInputProps) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (value: string) => {
    setQuery(value);
    onLookupChange(value);
    setIsOpen(value.trim().length > 0);
  };

  const handleClear = () => {
    setQuery('');
    onLookupChange('');
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleSelect = (item: Vocabulary) => {
    setQuery(item.word ?? '');
    setIsOpen(false);
    onSelectWord(item);
  };

  // Chuyển tiếp phím điều hướng từ InputGroupInput sang CommandList của cmdk
  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      return;
    }

    if (isOpen && ['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) {
      const commandRoot = document.querySelector('[data-vocab-command]');
      commandRoot?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: event.key,
          bubbles: true,
        }),
      );
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
      }
    }
  };

  return (
    <Popover
      open={isOpen}
      onOpenChange={(nextOpen, eventDetails) => {
        if (eventDetails.reason === 'trigger-press') {
          return;
        }
        setIsOpen(nextOpen);
      }}
    >
      <PopoverTrigger
        nativeButton={false}
        render={
          <div
            className={cn('w-full max-w-xl min-w-0', className)}
            onKeyDown={(event) => {
              if (event.key === ' ') {
                event.stopPropagation();
              }
            }}
          />
        }
      >
        <InputGroup className="h-10 min-w-0 sm:h-11">
          <InputGroupAddon align="inline-start">
            {isLoading ? (
              <Loader2 className="text-muted-foreground size-4 shrink-0 animate-spin" />
            ) : (
              <Search className="text-muted-foreground size-4 shrink-0" />
            )}
          </InputGroupAddon>

          <InputGroupInput
            ref={inputRef}
            aria-label="Tra cứu từ vựng"
            className="min-w-0 text-base sm:text-sm"
            placeholder="Tra cứu từ vựng tiếng Anh..."
            type="text"
            value={query}
            onKeyDown={handleInputKeyDown}
            onChange={(event) => {
              handleInputChange(event.target.value);
            }}
            onFocus={() => {
              if (query.trim().length > 0) setIsOpen(true);
            }}
          />

          {query && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                aria-label="Xóa từ khóa"
                size="icon-xs"
                type="button"
                variant="ghost"
                onClick={handleClear}
              >
                <X className="size-3.5" />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-(--anchor-width) max-w-[calc(100vw-1rem)] min-w-[min(calc(100vw-2rem),18rem)] p-0"
        initialFocus={false}
        sideOffset={6}
      >
        <Command data-vocab-command="" shouldFilter={false}>
          <CommandList className="max-h-none">
            {isLoading ? (
              <div className="space-y-2 p-2">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-2 px-2 py-1.5 sm:gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <Skeleton className="h-4 w-28 sm:w-36" />
                      <Skeleton className="h-3 w-full max-w-48" />
                    </div>
                    <Skeleton className="h-5 w-8 shrink-0 rounded-full" />
                  </div>
                ))}
              </div>
            ) : suggestions.length === 0 ? (
              <CommandEmpty className="px-3 py-6 text-center text-sm wrap-break-word">
                Không tìm thấy từ vựng phù hợp với "
                <span className="text-foreground font-medium">{query}</span>"
              </CommandEmpty>
            ) : (
              <ScrollArea className="max-h-[min(20rem,50dvh)]">
                <CommandGroup heading="Từ vựng gợi ý">
                  {suggestions.map((item, index) => {
                    const phonetic = item.ipaUk || item.ipaUs;

                    return (
                      <div key={item.id}>
                        {index > 0 && <CommandSeparator className="my-0.5 opacity-50" />}
                        <CommandItem
                          className="flex min-h-11 cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-sm sm:gap-3 sm:px-3.5 sm:py-2.5"
                          value={`${item.id}-${item.word}`}
                          onSelect={() => {
                            handleSelect(item);
                          }}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                              <span className="font-semibold">{item.word}</span>
                              {phonetic && (
                                <span className="text-muted-foreground font-mono text-xs">
                                  {phonetic}
                                </span>
                              )}
                              <span className="text-muted-foreground text-xs italic">
                                ({item.partOfSpeech})
                              </span>
                            </div>
                            <p className="text-muted-foreground mt-0.5 truncate text-xs">
                              {item.meaningVi}
                            </p>
                          </div>

                          <CommandShortcut className="flex shrink-0 items-center gap-1.5 tracking-normal sm:gap-2">
                            {item.cefrLevel && (
                              <Badge
                                className="px-1.5 text-[11px] font-semibold sm:px-2 sm:text-xs"
                                variant="secondary"
                              >
                                {item.cefrLevel}
                              </Badge>
                            )}
                            <ArrowUpRight className="text-muted-foreground hidden size-3.5 sm:block" />
                          </CommandShortcut>
                        </CommandItem>
                      </div>
                    );
                  })}
                </CommandGroup>
              </ScrollArea>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

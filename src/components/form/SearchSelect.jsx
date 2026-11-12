import { useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useLanguage } from '@/lib/i18n';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';

// Searchable dropdown. options: [{ label, sub? }]. onSelect receives the picked option.
export default function SearchSelect({ value, options, onSelect, placeholder = 'Select', searchPlaceholder = 'Search…', allowCustom = false }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const pick = (option) => { onSelect(option); setOpen(false); setQuery(''); };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className="flex h-12 w-full items-center justify-between gap-2 rounded-md border border-input bg-card px-3 text-left text-base shadow-sm">
          <span className={value ? 'truncate' : 'truncate text-muted-foreground'}>{value || placeholder}</span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-0">
        <Command>
          <CommandInput value={query} onValueChange={setQuery} placeholder={searchPlaceholder} className="text-base" />
          <CommandList>
            <CommandEmpty>
              {allowCustom && query.trim()
                ? <button type="button" className="font-medium text-primary underline-offset-4 hover:underline" onClick={() => pick({ label: query.trim() })}>{t('Use “{x}”', { x: query.trim() })}</button>
                : t('No results found.')}
            </CommandEmpty>
            <CommandGroup>
              {options.map((o) => (
                <CommandItem key={o.label} value={o.label} onSelect={() => pick(o)} className="py-2.5 text-base">
                  <Check className={`h-4 w-4 ${value === o.label ? 'opacity-100' : 'opacity-0'}`} />
                  <span className="min-w-0 flex-1 truncate">{o.label}</span>
                  {o.sub && <span className="truncate text-xs text-muted-foreground">{o.sub}</span>}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
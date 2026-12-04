'use client';

import type { BrShopItem } from '@stw/shared';
import { ChevronDown, RotateCcw, Search, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import {
  isDefaultBrFilters,
  NO_BR_FILTERS,
  setShowLego,
  TYPE_ORDER,
  typeKeyOf,
  useShowLego,
  type BrFilters,
  type BrOnly,
} from './brFilters';

/** Look lives in `.fn-chip` (globals.css): slant, header font, brand fill when active. */
const itemClass = 'fn-chip h-7 px-3';

/** Types the shop has today, in TYPE_ORDER, with the shop's own (localized) name. */
function typeOptions(items: BrShopItem[]) {
  const names = new Map<string, string>();
  for (const i of items) if (!names.has(typeKeyOf(i))) names.set(typeKeyOf(i), i.type);
  const rank = (k: string) => (TYPE_ORDER.includes(k) ? TYPE_ORDER.indexOf(k) : TYPE_ORDER.length);
  return [...names.keys()]
    .sort((a, b) => rank(a) - rank(b))
    .map((key) => ({ key, name: names.get(key)! }));
}

/** A slanted on/off switch in the chip style: the brand fill slides to the "on" side. */
function LegoSwitch() {
  const t = useTranslations('Shop.filters');
  const on = useShowLego();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setShowLego(!on)}
      className="fn-chip flex h-7 items-center gap-2 px-3"
      title={t('legoHint')}
    >
      <span>{t('lego')}</span>
      <span
        aria-hidden
        className={cn('relative h-3.5 w-7 bg-white/20 transition-colors', on && 'bg-brand')}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 size-2.5 bg-white transition-transform',
            on && 'translate-x-3.5',
          )}
        />
      </span>
    </button>
  );
}

/** The search field: matches item names as you type; Esc or the cross clears it. */
function SearchField({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  const t = useTranslations('Shop.filters');
  return (
    <label className="shop-search w-full sm:w-64 sm:shrink-0">
      <Search aria-hidden className="size-4 shrink-0 opacity-60" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) {
            e.preventDefault();
            onChange('');
          }
        }}
        placeholder={t('search')}
        aria-label={t('search')}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="shrink-0 opacity-60 hover:opacity-100"
          title={t('clearSearch')}
        >
          <X aria-hidden className="size-4" />
          <span className="sr-only">{t('clearSearch')}</span>
        </button>
      )}
    </label>
  );
}

/**
 * The BR shop's filter bar, pinned under the header while the shop scrolls (`.shop-bar`):
 * the filters (in the URL) and the name search (`search`, kept by the shop view).
 */
export function BrShopBar({
  value,
  onChange,
  search,
  onSearch,
  items,
  ref,
}: {
  value: BrFilters;
  onChange: (next: BrFilters) => void;
  search: string;
  onSearch: (next: string) => void;
  /** Today's offers (the type menu lists their types); none while loading. */
  items: BrShopItem[];
  ref?: React.Ref<HTMLDivElement>;
}) {
  const t = useTranslations('Shop.filters');
  const options = typeOptions(items);
  const label = (o: { key: string; name: string }) =>
    o.key === 'bundle' ? t('bundle') : o.key === 'track' ? t('track') : o.name;
  const typeCount = value.types.length;

  return (
    <div ref={ref} className="shop-bar">
      {/*
        Phones: the chips in one row that scrolls sideways, the search under it (wrapped, the
        bar took four rows of the screen). Wider: one row, the search at its right end.
      */}
      <div className="fn-panel flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:gap-3">
        <div className="-mx-1 flex items-center gap-3 overflow-x-auto px-1 [scrollbar-width:none] *:shrink-0 sm:flex-1 sm:flex-wrap sm:gap-y-2 sm:overflow-visible">
          <LegoSwitch />

          <ToggleGroup
            type="single"
            value={value.only ?? ''}
            onValueChange={(v) => onChange({ ...value, only: (v || null) as BrOnly | null })}
            spacing={1}
            aria-label={t('only')}
            className="sm:flex-wrap"
          >
            <ToggleGroupItem value="new" className={itemClass}>
              <span>{t('new')}</span>
            </ToggleGroupItem>
            <ToggleGroupItem value="first" className={itemClass}>
              <span>{t('first')}</span>
            </ToggleGroupItem>
            <ToggleGroupItem value="leaving" className={itemClass}>
              <span>{t('leaving')}</span>
            </ToggleGroupItem>
          </ToggleGroup>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                disabled={!options.length}
                className={
                  typeCount ? 'fn-chip h-7 px-3 ring-1 ring-accent-ui' : 'fn-chip h-7 px-3'
                }
              >
                <span>{t('type')}</span>
                {typeCount > 0 && <span className="tabular-nums">({typeCount})</span>}
                <ChevronDown aria-hidden />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              alignOffset={-10}
              className="w-auto max-w-[min(32rem,90vw)] p-2"
            >
              <ToggleGroup
                type="multiple"
                value={value.types}
                onValueChange={(v) => onChange({ ...value, types: v })}
                spacing={1}
                className="flex-wrap"
              >
                {options.map((o) => (
                  <ToggleGroupItem key={o.key} value={o.key} className={itemClass}>
                    <span>{label(o)}</span>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </PopoverContent>
          </Popover>

          {!(isDefaultBrFilters(value) && !search) && (
            <Button
              variant="ghost"
              size="sm"
              className="fn-chip h-7 px-2"
              title={t('reset')}
              onClick={() => {
                onChange(NO_BR_FILTERS);
                onSearch('');
              }}
            >
              <RotateCcw aria-hidden />
              <span className="sr-only">{t('reset')}</span>
            </Button>
          )}
        </div>

        <SearchField value={search} onChange={onSearch} />
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Check, Search } from "@/components/ui/icon";
import {
  CATEGORY_LABELS,
  commoditySubtitle,
  findCommodityById,
  searchCommodities,
  type Commodity,
} from "@/lib/commodities";

/**
 * A combobox over the seed's 44 commodities.
 *
 * The field stays free text — a user is allowed to type a product that is not in
 * the list, and the engine takes a name it has never seen. Picking a row is what
 * fills the rest of the form in.
 */
export function FoodCombobox({
  id,
  value,
  selectedId,
  onText,
  onPick,
  onClear,
  invalid,
}: {
  id: string;
  value: string;
  selectedId: string | null;
  onText: (text: string) => void;
  onPick: (commodity: Commodity) => void;
  onClear: () => void;
  invalid?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const listId = `${id}-listbox`;
  const wrapRef = React.useRef<HTMLDivElement>(null);

  const results = React.useMemo(() => searchCommodities(value), [value]);
  const selected = selectedId ? findCommodityById(selectedId) : undefined;
  const showList = open && results.length > 0;

  React.useEffect(() => {
    setActive(0);
  }, [value]);

  // Close when the pointer goes elsewhere without stealing the click.
  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const commit = (row: Commodity) => {
    onPick(row);
    setOpen(false);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.min(index + 1, results.length - 1));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
      return;
    }
    if (event.key === "Enter" && showList) {
      event.preventDefault();
      const row = results[active];
      if (row) commit(row);
      return;
    }
    if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="relative" ref={wrapRef}>
      <div className="relative">
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-subtle"
        >
          <Search size={14} />
        </span>
        <input
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={invalid || undefined}
          value={value}
          placeholder="Start typing a food — mango, poha, paneer…"
          onChange={(event) => {
            onText(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={cn(
            "w-full rounded-lg border bg-surface-2/70 py-2.5 pr-9 pl-9 text-[13px] text-fg placeholder:text-fg-muted/60 outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/20",
            invalid ? "border-error" : "border-line",
          )}
        />
        {selected ? (
          <span className="absolute top-1/2 right-2.5 -translate-y-1/2 text-ok">
            <Check size={14} />
          </span>
        ) : null}
      </div>

      {selected ? (
        <p className="mt-1.5 text-[11px] leading-snug text-fg-subtle">
          In the seed as <span className="text-fg-muted">{selected.name}</span> —{" "}
          {CATEGORY_LABELS[selected.category]}, {selected.source}
          <button
            type="button"
            onClick={onClear}
            className="ml-2 cursor-pointer text-accent underline underline-offset-2 hover:text-accent-deep"
          >
            enter my own values
          </button>
        </p>
      ) : null}

      {showList ? (
        <ul
          id={listId}
          role="listbox"
          data-lenis-prevent
          className="absolute z-40 mt-1.5 max-h-64 w-full overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-lg shadow-black/5"
        >
          {results.map((row, index) => (
            <li key={row.id} role="option" aria-selected={index === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(index)}
                onClick={() => commit(row)}
                className={cn(
                  "flex w-full cursor-pointer items-baseline justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors",
                  index === active ? "bg-accent-soft" : "hover:bg-surface-2",
                )}
              >
                <span className="min-w-0">
                  <span className="block truncate text-[13px] text-fg">{row.name}</span>
                  <span className="block truncate text-[11px] text-fg-subtle">
                    {commoditySubtitle(row)}
                  </span>
                </span>
                {row.moisturePct !== null ? (
                  <span className="num shrink-0 text-[11px] text-fg-muted">
                    {row.moisturePct}% water
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

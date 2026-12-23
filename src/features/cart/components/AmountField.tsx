"use client";

import { fill } from "@/shared/lib/fill";
import { ChevronDown, Minus, Plus } from "@/shared/ui/icons";
import { MAX_QUANTITY_LENGTH, UNITS, changeUnit, stepAmount, type Amount, type Unit } from "../lib/cart";

/** Dictionary strings the field needs. */
export type AmountCopy = { quantity: string; unit: string; less: string; more: string; units: Record<Unit, string> };

type Props = {
  /** Id of the number input, for a label or for focus after an error. */
  id: string;
  /** Product name, so a screen reader can tell several of these apart. */
  name: string;
  value: Amount;
  onChange: (next: Amount) => void;
  t: AmountCopy;
  /** Id of the error message under the field. */
  errorId?: string;
  /** dark: hairlines on a forest surface (Contact). */
  tone?: "light" | "dark";
};

const TONES = {
  light: {
    step: "size-11 text-forest hover:bg-forest hover:text-paper",
    box: "h-[3.25rem] bg-white has-[input:focus-visible]:outline-forest",
    line: "border-forest/40",
    bad: "border-red-deep",
    text: "text-forest",
    select: "hover:border-forest",
  },
  dark: {
    step: "size-10 text-paper hover:bg-paper hover:text-forest",
    box: "h-[2.875rem] has-[input:focus-visible]:outline-sun",
    line: "border-paper/35",
    bad: "border-[#ffb3a8]",
    text: "text-paper",
    // the list that opens is drawn by the system on its own background
    select: "hover:border-paper [&>option]:text-ink",
  },
} as const;

/** How much of one product: a number with minus and plus, and the unit it is counted in. */
export function AmountField({ id, name, value, onChange, t, errorId, tone = "light" }: Props) {
  const c = TONES[tone];
  const step = `grid shrink-0 cursor-pointer place-items-center rounded-full transition-colors duration-200 ${c.step}`;
  const box = `rounded-full border transition-colors ${c.box}`;
  return (
    <div role="group" aria-label={name} className="flex min-w-0 gap-2">
      <div className={`${box} flex shrink-0 items-center px-[3px] has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 ${errorId ? c.bad : c.line}`}>
        <button type="button" aria-label={fill(t.less, { name })} onClick={() => onChange(stepAmount(value, -1))} className={step}>
          <Minus className="size-4" />
        </button>
        <input
          id={id}
          aria-label={`${t.quantity}, ${name}`}
          aria-invalid={errorId ? true : undefined}
          aria-describedby={errorId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          maxLength={MAX_QUANTITY_LENGTH}
          value={value.quantity}
          onChange={(e) => onChange({ ...value, quantity: e.target.value })}
          className={`h-full w-[4.25rem] min-w-0 scroll-mt-32 bg-transparent text-center text-[17px] font-bold tabular-nums outline-none ${c.text}`}
        />
        <button type="button" aria-label={fill(t.more, { name })} onClick={() => onChange(stepAmount(value, 1))} className={step}>
          <Plus className="size-4" />
        </button>
      </div>
      <div className="relative min-w-0">
        <select
          aria-label={`${t.unit}, ${name}`}
          value={value.unit}
          onChange={(e) => onChange(changeUnit(value, e.target.value as Unit))}
          className={`${box} w-full cursor-pointer appearance-none pl-5 pr-11 text-[16px] font-semibold ${c.line} ${c.text} ${c.select}`}
        >
          {UNITS.map((unit) => (
            <option key={unit} value={unit}>
              {t.units[unit]}
            </option>
          ))}
        </select>
        <ChevronDown className={`pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 ${c.text}`} />
      </div>
    </div>
  );
}

import { describe, expect, it } from "vitest";
import en from "./dictionaries/en.json";
import id from "./dictionaries/id.json";

const keys = (o: unknown, prefix = ""): string[] =>
  o && typeof o === "object" && !Array.isArray(o)
    ? Object.entries(o).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k))
    : [prefix];

const valueAt = (o: unknown, path: string) =>
  path.split(".").reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], o);

/** Template names in a string, e.g. "{incoterm} from {min}" -> ["incoterm", "min"]. */
const slots = (value: unknown) =>
  typeof value === "string" ? [...value.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort() : [];

describe("dictionaries", () => {
  it("en and id have the same keys", () => {
    expect(keys(id).sort()).toEqual(keys(en).sort());
  });
  it("have no empty strings", () => {
    for (const dict of [en, id]) for (const k of keys(dict)) expect(valueAt(dict, k), k).not.toBe("");
  });
  it("use the same {template} names in en and id", () => {
    for (const k of keys(en)) expect(slots(valueAt(id, k)), k).toEqual(slots(valueAt(en, k)));
  });
});

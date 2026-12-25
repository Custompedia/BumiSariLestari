import type { Figure } from "@/shared/lib/figures";

/** Monthly capacity, shared by Home "Who We Are" and "The Quality". Placeholder (spec §11 item 6). */
export const CAPACITY: Figure = {
  id: "capacity",
  value: "00 t",
  label: { en: "Monthly capacity", id: "Kapasitas per bulan" },
  placeholder: true,
};

/** Company scale for Home "Who We Are" and the About page (ref. ofi: three big numbers). */
export const SCALE_FIGURES: readonly Figure[] = [
  { id: "farmers", value: "000+", label: { en: "Partner farmers", id: "Petani mitra" }, placeholder: true },
  CAPACITY,
  {
    id: "markets",
    value: "1",
    label: { en: "Export market", id: "Negara tujuan ekspor" },
    note: { en: "Singapore, more in progress", id: "Singapura, negara lain menyusul" },
  },
];

/** The cold room, from and to: the title of chapter III. */
export const COLD = { from: "8°C", to: "10°C" };

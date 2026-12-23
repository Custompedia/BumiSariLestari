import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const make = (paths: string[]) =>
  function Icon({ className = "size-4", ...rest }: IconProps) {
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...rest}
      >
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    );
  };

export const ArrowUpRight = make(["M7 7h10v10", "M7 17 17 7"]);
export const ArrowRight = make(["M5 12h14", "m12 5 7 7-7 7"]);
export const Quote = make(["M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z", "M14 2v6h6", "M8 13h8", "M8 17h5"]);
export const Plus = make(["M5 12h14", "M12 5v14"]);
export const Minus = make(["M5 12h14"]);
export const Cart = make(["M8 21h.01", "M19 21h.01", "M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 2-1.6L22 7H6"]);
export const ChevronDown = make(["m6 9 6 6 6-6"]);
export const Check = make(["M20 6 9 17l-5-5"]);
export const Download = make(["M12 15V3", "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", "m7 10 5 5 5-5"]);
export const Menu = make(["M4 6h16", "M4 12h16", "M4 18h16"]);
export const Close = make(["M18 6 6 18", "m6 6 12 12"]);
export const WhatsApp = make(["M7.9 20A9 9 0 1 0 4 16.1L2 22Z"]);
export const Mail = make(["M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z", "m22 6-10 7L2 6"]);
export const Instagram = make([
  "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z",
  "M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z",
  "M17.5 6.5h.01",
]);
export const MapPin = make([
  "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",
  "M12 7a3 3 0 1 0 0 6 3 3 0 1 0 0-6",
]);
export const BadgeCheck = make([
  "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z",
  "m9 12 2 2 4-4",
]);

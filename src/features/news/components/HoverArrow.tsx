import { ArrowRight } from "@/shared/ui/icons";

/** Arrow that opens in the middle of a photo while its card (`group`) is hovered or focused. */
export const HoverArrow = () => (
  <span
    aria-hidden="true"
    className="absolute left-1/2 top-1/2 grid h-11 w-[4.5rem] -translate-x-1/2 -translate-y-1/2 scale-50 place-items-center rounded-full bg-paper text-forest opacity-0 transition duration-300 ease-out group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
  >
    <ArrowRight className="size-5" />
  </span>
);

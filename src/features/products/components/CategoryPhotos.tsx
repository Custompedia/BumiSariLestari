import { cn } from "@/shared/lib/cn";
import { Img } from "@/shared/ui/Img";
import { CATEGORY_LOOK } from "../data/categories";
import type { Category } from "../types";

const frame = "relative overflow-hidden rounded-[22px] md:rounded-[36px]";
const photo = "chapter-photo absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover";

/** The photos under the name of a category: one across the page, or three side by side (phones: the main one above the other two). */
export function CategoryPhotos({ category, alts }: { category: Category; alts: readonly string[] }) {
  const { photos } = CATEGORY_LOOK[category];
  if (photos.length === 1) {
    return (
      <div className={cn(frame, "mt-[1.5vw] aspect-[4/5] sm:aspect-[16/9] lg:aspect-[2/1]")}>
        <Img src={photos[0].src} alt={alts[0]} sizes="(min-width: 1920px) 1810px, 96vw" className={photo} style={{ objectPosition: photos[0].focus }} />
      </div>
    );
  }
  return (
    <div className="mt-[1.5vw] grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5">
      {photos.map(({ src, focus }, i) => (
        <div key={src} className={cn(frame, "aspect-[3/4] sm:aspect-[2/3]", i === 0 && "max-sm:col-span-2 max-sm:aspect-square sm:order-2", i === 1 && "sm:order-1", i === 2 && "sm:order-3")}>
          <Img src={src} alt={alts[i]} sizes="(min-width: 1920px) 740px, (min-width: 640px) 40vw, 92vw" className={photo} style={{ objectPosition: focus }} />
        </div>
      ))}
    </div>
  );
}

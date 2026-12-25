import type { Photo } from "@/shared/cms";
import { cn } from "@/shared/lib/cn";
import { Img } from "@/shared/ui/Img";

const frame = "relative overflow-hidden rounded-[22px] md:rounded-[36px]";
const photo = "chapter-photo absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover";

/** The photos under the name of a category: one across the page, or three side by side (phones: the main one above the other two). */
export function CategoryPhotos({ photos, alts }: { photos: readonly Photo[]; alts: readonly string[] }) {
  if (photos.length === 1) {
    return (
      <div className={cn(frame, "mt-[1.5vw] aspect-[4/5] sm:aspect-[16/9] lg:aspect-[2/1]")}>
        <Img {...photos[0]} alt={alts[0]} sizes="(min-width: 1920px) 1810px, 96vw" className={photo} />
      </div>
    );
  }
  return (
    <div className="mt-[1.5vw] grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5">
      {photos.map((source, i) => (
        <div key={i} className={cn(frame, "aspect-[3/4] sm:aspect-[2/3]", i === 0 && "max-sm:col-span-2 max-sm:aspect-square sm:order-2", i === 1 && "sm:order-1", i === 2 && "sm:order-3")}>
          <Img {...source} alt={alts[i]} sizes="(min-width: 1920px) 740px, (min-width: 640px) 40vw, 92vw" className={photo} />
        </div>
      ))}
    </div>
  );
}

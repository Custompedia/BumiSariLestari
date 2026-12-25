import { getPageContent } from "@/shared/cms";
import { catalogueHref, contactOf } from "@/shared/contact/contact";
import type { Dictionary } from "@/shared/i18n/get-dictionary";
import { Download } from "@/shared/ui/icons";
import { Img } from "@/shared/ui/Img";
import { srcOf, type ImageSource } from "@/shared/ui/image-source";

/**
 * Catalogue card in the corner of the photo scene, left of the WhatsApp button.
 * The cover follows the open panel. Phones have the catalogue in MobileActionBar.
 */
export async function CatalogueCard({ t, covers }: { t: Dictionary; covers: readonly ImageSource[] }) {
  const contact = contactOf(await getPageContent());
  return (
    <a
      href={catalogueHref(contact, t.actions.catalogueMessage)}
      target="_blank"
      rel="noopener noreferrer"
      className="group absolute bottom-6 right-[6.5rem] flex gap-6 rounded-[10px] bg-paper p-2.5 pl-4 text-forest shadow-[0_18px_50px_rgb(15_39_28/0.35)] transition-transform duration-300 hover:-translate-y-1 max-md:hidden"
    >
      <span className="flex flex-col justify-between py-1">
        <span className="font-display text-[20px] leading-tight">{t.home.harvest.catalogueTitle}</span>
        <span className="flex items-center gap-2 text-[13px] font-bold">
          {t.actions.catalogue}
          <Download className="size-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
        </span>
      </span>
      <span aria-hidden="true" className="relative h-[6.5rem] w-20 overflow-hidden rounded-[5px]">
        {covers.map((src) => (
          <Img key={srcOf(src)} src={src} alt="" sizes="80px" className="harvest-cover absolute inset-0 size-full object-cover" />
        ))}
      </span>
    </a>
  );
}

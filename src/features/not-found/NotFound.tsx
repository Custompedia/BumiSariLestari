import Link from "next/link";
import { locales } from "@/shared/i18n/config";
import { getBuiltInDictionary } from "@/shared/i18n/get-dictionary";
import { Logo } from "@/shared/layout/Logo";
import { Button } from "@/shared/ui/Button";
import { Img } from "@/shared/ui/Img";
import { NotFoundMotion } from "./NotFound.motion";

/**
 * 404: one screen, "4 [melon] 4". Next.js gives this page no params, so both
 * languages are in the markup and globals.css shows the one that matches
 * <html lang> (.only-en, .only-id).
 */
export async function NotFound() {
  const copies = await Promise.all(locales.map(async (lang) => ({ lang, t: await getBuiltInDictionary(lang) })));
  return (
    <main id="main">
      <NotFoundMotion className="relative flex min-h-svh flex-col overflow-clip bg-forest text-paper">
        <div className="container-x pt-5">
          {copies.map(({ lang, t }) => (
            <Link key={lang} href={`/${lang}`} aria-label={t.nav.home} className={`only-${lang} inline-block w-fit rounded-full bg-paper px-4 py-2.5`}>
              <Logo alt="" className="h-auto w-[12.6rem] lg:w-[15.1rem]" />
            </Link>
          ))}
        </div>
        <div className="container-x flex flex-1 flex-col items-center justify-center py-12 text-center">
          <div aria-hidden="true" className="flex items-center justify-center font-display text-[min(38vw,46svh)] leading-[0.8] tracking-[-0.04em] text-sun">
            <span data-intro className="lost-four">4</span>
            <span data-intro className="lost-melon mx-[0.02em] block w-[0.72em]">
              <Img src="/img/cutouts/rock-melon-half.webp" alt="" loading="eager" sizes="(min-width: 768px) 30vw, 40vw" className="w-full" />
            </span>
            <span data-intro className="lost-four">4</span>
          </div>
          {copies.map(({ lang, t }) => (
            <div key={lang} lang={lang} className={`only-${lang}`}>
              <h1 data-intro className="lost-fade mt-10 font-display text-balance text-[clamp(2rem,4.6vw,4.25rem)] leading-[1.02] tracking-[-0.02em]">
                <span className="sr-only">404: </span>
                {t.notFound.title}
              </h1>
              <p data-intro className="lost-fade mx-auto mt-5 max-w-[30rem] text-[17px] leading-relaxed text-paper/85">{t.notFound.text}</p>
              <div data-intro className="lost-fade mt-8 flex flex-wrap justify-center gap-3">
                <Button href={`/${lang}`} variant="outline-light">
                  {t.notFound.home}
                </Button>
                <Button href={`/${lang}/products`} variant="outline-light">
                  {t.notFound.products}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </NotFoundMotion>
    </main>
  );
}

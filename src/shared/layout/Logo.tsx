/** Company logo, horizontal (docs/ASET BSL/logo 2.png as a vector). */
export function Logo({ className, alt = "PT Bumi Sari Lestari" }: { className?: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- small static SVG, no variants needed
  return <img src="/brand/logo.svg" alt={alt} width={1846} height={316} className={className} />;
}

/** Company logo (temporary scan with transparent background until the original file arrives, spec §11 item 1). */
export function Logo({ className, alt = "PT Bumi Sari Lestari" }: { className?: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- small static PNG, no variants needed
  return <img src="/brand/logo.png" alt={alt} width={1423} height={141} className={className} />;
}

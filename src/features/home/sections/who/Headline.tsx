/**
 * Big centred headline with small connecting words, like a label on a crate:
 * in the dictionary "\n" starts a line and ~tildes~ mark the small words.
 * Each line sits in its own mask so it can rise into view (WhoWeAre.motion.tsx).
 */
export function Headline({ text, className }: { text: string; className?: string }) {
  return (
    <h2 className={className}>
      {text.split("\n").map((line, i) => (
        <span key={i} className="who-line block overflow-clip pb-[0.14em] -mb-[0.14em]">
          <span className="who-line-in block">
            {line.split("~").map((part, j) =>
              j % 2 ? (
                <span key={j} className="text-[0.42em] tracking-normal text-muted">
                  {part}
                </span>
              ) : (
                part
              ),
            )}{" "}
          </span>
        </span>
      ))}
    </h2>
  );
}

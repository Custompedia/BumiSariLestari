import { Fragment } from "react";

/** Lines of a statement with ~small~ words between the large ones. */
export function MixedLines({ text, lineClass }: { text: string; lineClass: string }) {
  return text.split("\n").map((line) => (
    <Fragment key={line}>
      <span className={`block ${lineClass}`}>
        {line.split("~").map((part, i) => (i % 2 ? <small key={i} className="align-baseline text-[0.42em] tracking-normal">{part}</small> : part))}
      </span>{" "}
    </Fragment>
  ));
}

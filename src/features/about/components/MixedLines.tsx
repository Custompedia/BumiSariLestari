import { Fragment } from "react";

/** Lines of a statement with ~small~ words between the large ones. */
export function MixedLines({ text, lineClass }: { text: string; lineClass: string }) {
  return text.split("\n").map((line, i) => (
    <Fragment key={i}>
      <span className={`block ${lineClass}`}>
        {line.split("~").map((part, j) => (j % 2 ? <small key={j} className="align-baseline text-[0.42em] tracking-normal">{part}</small> : part))}
      </span>{" "}
    </Fragment>
  ));
}

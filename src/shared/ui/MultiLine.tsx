import { Fragment } from "react";

/** Renders "\n" in dictionary strings as <br>, which SplitText keeps as line breaks. */
export function MultiLine({ text }: { text: string }) {
  return text.split("\n").map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ));
}

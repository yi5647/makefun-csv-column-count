// CSV column count, by the brief's scanner taken literally.
// A double-quote toggles the inside-quotes flag wherever it
// stands, except a doubled double-quote while inside quotes
// is one literal quote and leaves the flag on. A comma while
// the flag is off is a field boundary; the field count of a
// line is one more than its boundary commas. Lines end at
// LF only, the flag resets each line, and every line ends
// with an LF. Reads /input/<id>.in, writes one decimal
// count per line to /output/<id>.out.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const COMMA = 44;
const QUOTE = 34;
const LF = 10;

// One left-to-right byte scan; only comma, quote, LF matter.
function countFields(data: Buffer): string {
  const answers: string[] = [];
  let inside = false;
  let boundaries = 0;
  for (let i = 0; i < data.length; i++) {
    const b = data[i];
    if (b === QUOTE) {
      if (inside && data[i + 1] === QUOTE) {
        i++; // doubled quote inside quotes: literal, flag stays
      } else {
        inside = !inside;
      }
    } else if (b === COMMA && !inside) {
      boundaries++;
    } else if (b === LF) {
      answers.push(String(boundaries + 1));
      boundaries = 0;
      inside = false;
    }
  }
  return answers.length ? answers.join("\n") + "\n" : "";
}

const name = readdirSync("/input").sort()[0];
const data = readFileSync(join("/input", name));
mkdirSync("/output", { recursive: true });
writeFileSync(
  join("/output", name.replace(/\.in$/, ".out")),
  countFields(data),
  "utf-8",
);

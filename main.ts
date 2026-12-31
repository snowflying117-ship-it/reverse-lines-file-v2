// Write the lines of the single .in file in reverse order, byte-exact.
//
// Approach: work on the raw Buffer and split it at LF (0x0a) bytes only,
// so CR bytes stay attached to their line and no decoding can alter the
// content. A trailing LF does not create an extra empty line, an empty
// file yields empty output, and every output line is terminated with LF.
import * as fs from "fs";
import * as path from "path";

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  const inFiles = fs
    .readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"));
  if (inFiles.length !== 1) {
    throw new Error(`expected exactly one .in file in ${inputDir}, found ${inFiles.length}`);
  }
  const inName = inFiles[0];

  const data = fs.readFileSync(path.join(inputDir, inName));

  const lines: Buffer[] = [];
  if (data.length > 0) {
    let start = 0;
    for (let i = 0; i < data.length; i++) {
      if (data[i] === 0x0a) {
        lines.push(data.subarray(start, i));
        start = i + 1;
      }
    }
    if (start < data.length) {
      lines.push(data.subarray(start));
    }
    // If the file ended with LF, start === data.length and no extra
    // empty line is added.
  }

  const lf = Buffer.from([0x0a]);
  const parts: Buffer[] = [];
  for (const line of lines.reverse()) {
    parts.push(line, lf);
  }

  fs.mkdirSync(outputDir, { recursive: true });
  const outName = inName.slice(0, -".in".length) + ".out";
  fs.writeFileSync(path.join(outputDir, outName), Buffer.concat(parts));
}

main();

#!/usr/bin/env node
import path from "node:path";
import { parseArgs } from "./args.js";
import { UserFacingError } from "./errors.js";
import { convert } from "./index.js";

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const { scene, plan } = await convert(options);
  console.log(`Generated Hyperframes project: ${options.outDir}`);
  console.log(`Scene: ${scene.nodes.length} nodes, ${scene.edges.length} edges, ${plan.duration}s`);
  if (options.render) {
    console.log(`Rendered MP4: ${path.join(options.outDir, "output.mp4")}`);
  } else if (options.open) {
    console.log("Preview server started.");
  } else {
    console.log(`Next: cd ${options.outDir} && npx hyperframes preview`);
    console.log(`Render: cd ${options.outDir} && npx hyperframes render --output output.mp4`);
  }
}

main().catch((error) => {
  if (error instanceof UserFacingError) {
    if (error.message) {
      const stream = error.exitCode === 0 ? process.stdout : process.stderr;
      stream.write(`${error.message}${error.message.endsWith("\n") ? "" : "\n"}`);
    }
    process.exit(error.exitCode);
  }
  console.error(error);
  process.exit(1);
});

#!/usr/bin/env node
import { parseArgs } from "./args.js";
import { UserFacingError } from "./errors.js";
import { convert } from "./index.js";

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const { scene, plan } = await convert(options);
  console.log(`Generated Hyperframes project: ${options.outDir}`);
  console.log(`Scene: ${scene.nodes.length} nodes, ${scene.edges.length} edges, ${plan.duration}s`);
  console.log(`Next: cd ${options.outDir} && npx hyperframes preview`);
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

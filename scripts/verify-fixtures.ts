import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { convert } from "../src/index.js";
import type { CliOptions, MotionPlan } from "../src/types.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtureDir = path.join(rootDir, "test", "fixtures", "flowcharts");

const fixtures = [
  "basic.mmd",
  "branching-subgraphs.mmd",
  "chained-and-styled.mmd",
  "edge-operators.mmd",
  "fanout-and-joins.mmd",
  "frontmatter-comments.mmd",
  "large-system.mmd",
  "quoted-labels.mmd",
];

for (const fixture of fixtures) {
  const inputPath = path.join(fixtureDir, fixture);
  const outDir = await mkdtemp(path.join(os.tmpdir(), `mmd2hf-${path.basename(fixture, ".mmd")}-`));
  try {
    const options: CliOptions = {
      inputPath,
      outDir,
      preset: "cinematic-light",
      resolution: "fit",
      duration: "auto",
      captions: false,
      kenBurns: false,
      render: false,
      open: false,
      strict: true,
    };
    const { scene, plan } = await convert(options);
    assertFixturePlan(fixture, scene.nodes.length, scene.edges.length, plan);
    await run("npx", ["hyperframes", "lint"], outDir);
    console.log(`ok ${fixture}: ${scene.nodes.length} nodes, ${scene.edges.length} edges, ${plan.duration}s`);
  } finally {
    await rm(outDir, { recursive: true, force: true });
  }
}

function assertFixturePlan(
  fixture: string,
  nodeCount: number,
  edgeCount: number,
  plan: MotionPlan,
): void {
  if (nodeCount < 2 || edgeCount < 1) {
    throw new Error(`${fixture}: expected extracted nodes and edges, got ${nodeCount}/${edgeCount}`);
  }
  if (plan.duration <= 0 || plan.duration > 24) {
    throw new Error(`${fixture}: expected duration in (0, 24], got ${plan.duration}`);
  }
  if (plan.captions !== false) {
    throw new Error(`${fixture}: fixture verification expects captions off by default`);
  }
  if (plan.kenBurns !== false) {
    throw new Error(`${fixture}: fixture verification expects Ken Burns off by default`);
  }
  if (plan.steps.length < nodeCount) {
    throw new Error(`${fixture}: expected at least one reveal step per node`);
  }
}

async function run(command: string, args: string[], cwd: string): Promise<void> {
  const child = spawn(command, args, {
    cwd,
    stdio: ["ignore", "pipe", "pipe"],
    env: process.env,
  });
  let stdout = "";
  let stderr = "";
  child.stdout?.on("data", (chunk) => {
    stdout += String(chunk);
  });
  child.stderr?.on("data", (chunk) => {
    stderr += String(chunk);
  });
  const exitCode = await new Promise<number | null>((resolve, reject) => {
    child.on("error", reject);
    child.on("close", resolve);
  });
  if (exitCode !== 0) {
    throw new Error(
      `${command} ${args.join(" ")} failed in ${cwd}\n${stdout.trim()}\n${stderr.trim()}`,
    );
  }
}

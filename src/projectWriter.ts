import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import type { CliOptions, MotionPlan, SvgScene } from "./types.js";
import { generateHyperframesHtml } from "./hyperframesGenerator.js";
import { UserFacingError } from "./errors.js";

export async function readSource(inputPath: string): Promise<string> {
  try {
    return await readFile(inputPath, "utf8");
  } catch (error) {
    throw new UserFacingError(
      `Could not read input file: ${inputPath}\n${error instanceof Error ? error.message : String(error)}`,
      1,
    );
  }
}

export async function writeProject(
  options: CliOptions,
  source: string,
  scene: SvgScene,
  plan: MotionPlan,
): Promise<void> {
  await mkdir(options.outDir, { recursive: true });
  await writeFile(path.join(options.outDir, "index.html"), generateHyperframesHtml(scene, plan), "utf8");
  await writeFile(path.join(options.outDir, "source.mmd"), source, "utf8");
  await writeFile(path.join(options.outDir, "motion-plan.json"), `${JSON.stringify(plan, null, 2)}\n`, "utf8");
  await writeFile(path.join(options.outDir, "README.md"), generatedReadme(options, plan), "utf8");
  await writeFile(path.join(options.outDir, "package.json"), generatedPackageJson(), "utf8");
}

export async function maybeRunHyperframes(options: CliOptions): Promise<void> {
  if (options.render) {
    await run("npx", ["hyperframes", "render", "--output", "output.mp4"], options.outDir);
  }
  if (options.open) {
    const child = spawn("npx", ["hyperframes", "preview"], {
      cwd: options.outDir,
      stdio: "inherit",
      env: process.env,
    });
    child.unref();
  }
}

function generatedReadme(options: CliOptions, plan: MotionPlan): string {
  return `# Generated Mermaid Motion

Source: \`${path.basename(options.inputPath)}\`

## Commands

\`\`\`bash
npx hyperframes preview
npx hyperframes lint
npx hyperframes render --output output.mp4
\`\`\`

## Motion

- Preset: ${plan.preset}
- Resolution: ${plan.resolution} (${plan.stage.width}x${plan.stage.height})
- Duration: ${plan.duration}s
- Captions: ${plan.captions ? "on" : "off"}
- Ken Burns: ${plan.kenBurns ? "on" : "off"}
- Nodes: ${plan.scene.nodeCount}
- Edges: ${plan.scene.edgeCount}
`;
}

function generatedPackageJson(): string {
  return `${JSON.stringify(
    {
      private: true,
      type: "module",
      scripts: {
        preview: "hyperframes preview",
        lint: "hyperframes lint",
        render: "hyperframes render --output output.mp4",
      },
    },
    null,
    2,
  )}\n`;
}

async function run(command: string, args: string[], cwd: string): Promise<void> {
  const child = spawn(command, args, { cwd, stdio: "inherit", env: process.env });
  const exitCode = await new Promise<number | null>((resolve, reject) => {
    child.on("error", reject);
    child.on("close", resolve);
  });
  if (exitCode !== 0) {
    throw new UserFacingError(`${command} ${args.join(" ")} failed with exit code ${exitCode}.`, 3);
  }
}

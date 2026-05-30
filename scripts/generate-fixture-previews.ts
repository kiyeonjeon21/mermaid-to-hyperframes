import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { convert } from "../src/index.js";
import type { CliOptions } from "../src/types.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtureDir = path.join(rootDir, "test", "fixtures", "flowcharts");
const outputRoot = path.join(fixtureDir, "outputs");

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

await mkdir(outputRoot, { recursive: true });

const indexRows: string[] = [];

for (const fixture of fixtures) {
  const name = path.basename(fixture, ".mmd");
  const inputPath = path.join(fixtureDir, fixture);
  const outDir = path.join(outputRoot, name);
  const source = await readFile(inputPath, "utf8");

  const hasKenBurnsVariant = name === "large-system";
  await writeFile(
    path.join(fixtureDir, `${name}.md`),
    markdownForFixture(name, fixture, source, hasKenBurnsVariant),
    "utf8",
  );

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
  await run("npx", ["hyperframes", "lint"], outDir);
  await run("npx", ["hyperframes", "render", "--output", "output.mp4"], outDir);
  indexRows.push(
    `| ${name} | ${scene.nodes.length} | ${scene.edges.length} | ${plan.duration}s | [Markdown](./${name}.md) | [HTML](./outputs/${name}/index.html) | [MP4](./outputs/${name}/output.mp4) |`,
  );
  console.log(`generated ${name}: ${scene.nodes.length} nodes, ${scene.edges.length} edges`);

  if (hasKenBurnsVariant) {
    const variantName = `${name}-ken-burns`;
    const variantOutDir = path.join(outputRoot, variantName);
    const variant = await convert({
      ...options,
      outDir: variantOutDir,
      kenBurns: true,
    });
    await run("npx", ["hyperframes", "lint"], variantOutDir);
    await run("npx", ["hyperframes", "render", "--output", "output.mp4"], variantOutDir);
    indexRows.push(
      `| ${variantName} | ${variant.scene.nodes.length} | ${variant.scene.edges.length} | ${variant.plan.duration}s | [Markdown](./${name}.md) | [HTML](./outputs/${variantName}/index.html) | [MP4](./outputs/${variantName}/output.mp4) |`,
    );
    console.log(`generated ${variantName}: ${variant.scene.nodes.length} nodes, ${variant.scene.edges.length} edges`);
  }
}

await writeFile(path.join(fixtureDir, "README.md"), indexMarkdown(indexRows), "utf8");

function markdownForFixture(name: string, fixture: string, source: string, hasKenBurnsVariant: boolean): string {
  return `# ${titleize(name)}

Source: [${fixture}](./${fixture})

\`\`\`mermaid
${source.trim()}
\`\`\`

## Generated Output

- Hyperframes HTML: [outputs/${name}/index.html](./outputs/${name}/index.html)
- Motion plan: [outputs/${name}/motion-plan.json](./outputs/${name}/motion-plan.json)
- MP4 render: [outputs/${name}/output.mp4](./outputs/${name}/output.mp4)
${hasKenBurnsVariant ? `- Ken Burns HTML: [outputs/${name}-ken-burns/index.html](./outputs/${name}-ken-burns/index.html)
- Ken Burns MP4: [outputs/${name}-ken-burns/output.mp4](./outputs/${name}-ken-burns/output.mp4)
` : ""}

Default render uses \`--resolution fit\` and a static fit-to-frame camera. Regenerate with \`--ken-burns on\` manually if you want a moving-camera variant, or \`--resolution landscape\` if you need fixed 1920x1080 output.
`;
}

function indexMarkdown(rows: string[]): string {
  return `# Flowchart Fixture Previews

These fixtures exercise the Mermaid-to-Hyperframes converter with increasingly complex flowcharts. Each Markdown file embeds the Mermaid source for preview, and each output directory contains the generated Hyperframes project plus a rendered MP4.

| Fixture | Nodes | Edges | Duration | Mermaid Preview | Hyperframes HTML | MP4 |
| --- | ---: | ---: | ---: | --- | --- | --- |
${rows.join("\n")}

Regenerate all previews:

\`\`\`bash
npm run fixtures:previews
\`\`\`
`;
}

function titleize(value: string): string {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

async function run(command: string, args: string[], cwd: string): Promise<void> {
  const child = spawn(command, args, {
    cwd,
    stdio: "inherit",
    env: process.env,
  });
  const exitCode = await new Promise<number | null>((resolve, reject) => {
    child.on("error", reject);
    child.on("close", resolve);
  });
  if (exitCode !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed in ${cwd}`);
  }
}

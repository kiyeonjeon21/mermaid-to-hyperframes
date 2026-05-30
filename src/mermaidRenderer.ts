import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { UserFacingError } from "./errors.js";

const require = createRequire(import.meta.url);

export async function renderMermaidSvg(source: string): Promise<string> {
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), "mmd2hf-"));
  const inputPath = path.join(tmpDir, "input.mmd");
  const outputPath = path.join(tmpDir, "output.svg");
  const configPath = path.join(tmpDir, "mermaid-config.json");
  const puppeteerConfigPath = path.join(tmpDir, "puppeteer-config.json");

  try {
    await writeFile(inputPath, source, "utf8");
    await writeFile(
      configPath,
      JSON.stringify({
        themeVariables: {
          fontFamily: "sans-serif",
        },
      }),
      "utf8",
    );
    const packageEntry = require.resolve("@mermaid-js/mermaid-cli");
    const cliPath = path.join(path.dirname(packageEntry), "cli.js");
    const args = [
      cliPath,
      "--input",
      inputPath,
      "--output",
      outputPath,
      "--backgroundColor",
      "transparent",
      "--configFile",
      configPath,
    ];

    if (needsNoSandboxChromium()) {
      await writeFile(
        puppeteerConfigPath,
        JSON.stringify({
          args: ["--no-sandbox", "--disable-setuid-sandbox"],
        }),
        "utf8",
      );
      args.push("--puppeteerConfigFile", puppeteerConfigPath);
    }

    await run(process.execPath, args);
    return await readFile(outputPath, "utf8");
  } catch (error) {
    if (error instanceof UserFacingError) throw error;
    throw new UserFacingError(
      `Mermaid render failed.\n${error instanceof Error ? error.message : String(error)}`,
      1,
    );
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
}

function needsNoSandboxChromium(): boolean {
  return process.env.CI === "true" || process.env.MMD2HF_CHROMIUM_NO_SANDBOX === "true";
}

async function run(command: string, args: string[]): Promise<void> {
  const child = spawn(command, args, {
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      ...process.env,
      PUPPETEER_DISABLE_HEADLESS_WARNING: "true",
    },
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
    const detail = [stderr.trim(), stdout.trim()].filter(Boolean).join("\n");
    throw new UserFacingError(detail || `Command failed: ${command} ${args.join(" ")}`, 1);
  }
}

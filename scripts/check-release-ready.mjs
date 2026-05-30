#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const PACKAGE_NAME = "mermaid-to-hyperframes";

const readHookInput = async () => {
  let input = "";
  process.stdin.setEncoding("utf8");
  for await (const chunk of process.stdin) input += chunk;
  if (!input.trim()) return {};
  try {
    return JSON.parse(input);
  } catch {
    return {};
  }
};

const isHookMode = process.argv.includes("--codex-hook");
const requireNewVersion = process.argv.includes("--require-new-version");
const hookInput = isHookMode ? await readHookInput() : {};
const root = findGitRoot();
const pkg = JSON.parse(readFileSync(`${root}/package.json`, "utf8"));
const problems = [];
const warnings = [];

if (pkg.name !== PACKAGE_NAME) {
  problems.push(`package name must be ${PACKAGE_NAME}`);
}
if (pkg.private === true) {
  problems.push("package.json must not be private before npm publish");
}
for (const field of ["description", "license", "repository", "bugs", "homepage", "publishConfig"]) {
  if (!pkg[field]) problems.push(`package.json is missing ${field}`);
}
if (pkg.publishConfig?.access !== "public") {
  problems.push("publishConfig.access must be public");
}
if (!pkg.bin?.["mermaid-to-hyperframes"] || !pkg.bin?.mmd2hyperframes) {
  problems.push("package.json should expose both mermaid-to-hyperframes and mmd2hyperframes bins");
}
if (!Array.isArray(pkg.files) || !pkg.files.includes("dist/")) {
  problems.push("package.json files must include dist/");
}
if (!pkg.scripts?.prepublishOnly?.includes("release:check")) {
  problems.push("prepublishOnly must run release:check");
}
if (!pkg.scripts?.preversion || !pkg.scripts?.postversion) {
  problems.push("preversion/postversion scripts should guard npm version changes");
}
if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z-.]+)?$/.test(pkg.version)) {
  problems.push(`version is not semver-like: ${pkg.version}`);
}

const published = npmViewVersion(pkg.name);
if (published.status === "found") {
  const comparison = compareSemver(pkg.version, published.version);
  if (requireNewVersion && comparison <= 0) {
    problems.push(`local version ${pkg.version} must be greater than published ${published.version}`);
  } else if (comparison <= 0) {
    warnings.push(`local version ${pkg.version} is already published as ${published.version}`);
  }
} else if (published.status === "offline") {
  warnings.push(`could not check npm registry: ${published.message}`);
}

if (problems.length === 0) {
  if (!isHookMode) {
    for (const warning of warnings) console.warn(`warning: ${warning}`);
    console.log(`release metadata ok for ${pkg.name}@${pkg.version}`);
  }
  process.exit(0);
}

const reason = [
  "Release metadata check failed.",
  ...problems.map((problem) => `- ${problem}`),
  ...warnings.map((warning) => `- warning: ${warning}`),
].join("\n");

if (isHookMode) {
  const payload =
    hookInput.stop_hook_active === true
      ? {
          continue: false,
          stopReason: reason,
          systemMessage: "Release metadata is still not ready.",
        }
      : {
          decision: "block",
          reason,
        };
  process.stdout.write(JSON.stringify(payload));
  process.exit(0);
}

console.error(reason);
process.exit(1);

function findGitRoot() {
  const result = spawnSync("git", ["rev-parse", "--show-toplevel"], {
    encoding: "utf8",
  });
  return result.status === 0 ? result.stdout.trim() : process.cwd();
}

function npmViewVersion(name) {
  const result = spawnSync("npm", ["view", name, "version", "--json"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (result.status === 0) {
    return { status: "found", version: JSON.parse(result.stdout.trim()) };
  }
  const output = `${result.stdout}\n${result.stderr}`;
  if (output.includes("E404") || output.includes("Not Found")) {
    return { status: "missing" };
  }
  return { status: "offline", message: output.trim().split("\n").slice(0, 2).join(" ") };
}

function compareSemver(a, b) {
  const parse = (value) =>
    value
      .split("-", 1)[0]
      .split(".")
      .map((part) => Number.parseInt(part, 10));
  const left = parse(a);
  const right = parse(b);
  for (let index = 0; index < 3; index += 1) {
    if ((left[index] ?? 0) > (right[index] ?? 0)) return 1;
    if ((left[index] ?? 0) < (right[index] ?? 0)) return -1;
  }
  return 0;
}

import path from "node:path";
import type { CliOptions, Preset, Resolution } from "./types.js";
import { UserFacingError } from "./errors.js";

const PRESETS = new Set<Preset>(["cinematic-light", "paper", "dark-neon"]);
const RESOLUTIONS = new Set<Resolution>(["fit", "landscape", "portrait", "square"]);

export function printHelp(): string {
  return [
    "Usage: mmd2hyperframes <input.mmd> [options]",
    "",
    "Options:",
    "  --out <dir>                 Output Hyperframes project directory",
    "  --preset <name>             cinematic-light | paper | dark-neon",
    "  --resolution <name>         fit | landscape | portrait | square (default: fit)",
    "  --duration <seconds|auto>   Generated timeline duration",
    "  --captions <on|off>         Bottom explainer captions (default: off)",
    "  --no-captions               Alias for --captions off",
    "  --ken-burns <on|off>        Smooth camera pan/zoom (default: off)",
    "  --no-ken-burns              Alias for --ken-burns off",
    "  --render                    Run hyperframes render after generation",
    "  --open                      Run hyperframes preview after generation",
    "  --strict                    Fail instead of falling back when extraction is partial",
    "  -h, --help                  Show help",
    "",
  ].join("\n");
}

export function parseArgs(argv: string[]): CliOptions {
  const args = [...argv];
  if (args.includes("-h") || args.includes("--help")) {
    throw new UserFacingError(printHelp(), 0);
  }

  const input = args.shift();
  if (!input || input.startsWith("-")) {
    throw new UserFacingError(`${printHelp()}Missing required <input.mmd>.`, 1);
  }

  const defaults: Omit<CliOptions, "inputPath"> = {
    outDir: path.resolve(process.cwd(), path.basename(input, path.extname(input)) + "-hyperframes"),
    preset: "cinematic-light",
    resolution: "fit",
    duration: "auto",
    captions: false,
    kenBurns: false,
    render: false,
    open: false,
    strict: false,
  };

  const options: CliOptions = {
    inputPath: path.resolve(process.cwd(), input),
    ...defaults,
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    switch (arg) {
      case "--out": {
        const value = requireValue(args, ++i, arg);
        options.outDir = path.resolve(process.cwd(), value);
        break;
      }
      case "--preset": {
        const value = requireValue(args, ++i, arg) as Preset;
        if (!PRESETS.has(value)) {
          throw new UserFacingError(`Unsupported preset "${value}".`);
        }
        options.preset = value;
        break;
      }
      case "--resolution": {
        const value = requireValue(args, ++i, arg) as Resolution;
        if (!RESOLUTIONS.has(value)) {
          throw new UserFacingError(`Unsupported resolution "${value}".`);
        }
        options.resolution = value;
        break;
      }
      case "--duration": {
        const value = requireValue(args, ++i, arg);
        if (value === "auto") {
          options.duration = "auto";
        } else {
          const parsed = Number(value);
          if (!Number.isFinite(parsed) || parsed <= 0) {
            throw new UserFacingError(`--duration must be "auto" or a positive number.`);
          }
          options.duration = parsed;
        }
        break;
      }
      case "--captions": {
        const value = requireValue(args, ++i, arg);
        options.captions = parseBooleanFlag(value, arg);
        break;
      }
      case "--no-captions":
        options.captions = false;
        break;
      case "--ken-burns": {
        const value = requireValue(args, ++i, arg);
        options.kenBurns = parseBooleanFlag(value, arg);
        break;
      }
      case "--no-ken-burns":
        options.kenBurns = false;
        break;
      case "--render":
        options.render = true;
        break;
      case "--open":
        options.open = true;
        break;
      case "--strict":
        options.strict = true;
        break;
      default:
        throw new UserFacingError(`Unknown option "${arg}".\n\n${printHelp()}`);
    }
  }

  return options;
}

function parseBooleanFlag(value: string, flag: string): boolean {
  if (["on", "true", "yes", "1"].includes(value.toLowerCase())) return true;
  if (["off", "false", "no", "0"].includes(value.toLowerCase())) return false;
  throw new UserFacingError(`${flag} must be "on" or "off".`);
}

function requireValue(args: string[], index: number, flag: string): string {
  const value = args[index];
  if (!value || value.startsWith("-")) {
    throw new UserFacingError(`${flag} requires a value.`);
  }
  return value;
}

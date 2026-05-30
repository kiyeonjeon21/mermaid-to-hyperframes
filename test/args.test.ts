import assert from "node:assert/strict";
import test from "node:test";
import { parseArgs } from "../src/args.js";

test("captions default to off", () => {
  const options = parseArgs(["diagram.mmd"]);
  assert.equal(options.captions, false);
  assert.equal(options.kenBurns, false);
  assert.equal(options.resolution, "fit");
});

test("parses captions on and off", () => {
  assert.equal(parseArgs(["diagram.mmd", "--captions", "on"]).captions, true);
  assert.equal(parseArgs(["diagram.mmd", "--captions", "off"]).captions, false);
  assert.equal(parseArgs(["diagram.mmd", "--no-captions"]).captions, false);
});

test("parses ken burns on and off", () => {
  assert.equal(parseArgs(["diagram.mmd", "--ken-burns", "on"]).kenBurns, true);
  assert.equal(parseArgs(["diagram.mmd", "--ken-burns", "off"]).kenBurns, false);
  assert.equal(parseArgs(["diagram.mmd", "--no-ken-burns"]).kenBurns, false);
});

test("parses fit resolution", () => {
  assert.equal(parseArgs(["diagram.mmd", "--resolution", "fit"]).resolution, "fit");
  assert.equal(parseArgs(["diagram.mmd", "--resolution", "landscape"]).resolution, "landscape");
});

import assert from "node:assert/strict";
import test from "node:test";
import { scanFlowchart } from "../src/flowScanner.js";

test("scans simple flowchart edges and labels", () => {
  const graph = scanFlowchart(`flowchart TD
    A[Start] --> B{Ready?}
    B -- yes --> C[Ship]
    B -->|no| D[Fix]
  `);

  assert.equal(graph.direction, "TD");
  assert.deepEqual(graph.edges, [
    { source: "A", target: "B", label: undefined },
    { source: "B", target: "C", label: "yes" },
    { source: "B", target: "D", label: "no" },
  ]);
});

test("scans chained flowchart edges", () => {
  const graph = scanFlowchart("graph LR\nA --> B --> C");
  assert.deepEqual(graph.edges, [
    { source: "A", target: "B", label: undefined },
    { source: "B", target: "C", label: undefined },
  ]);
});

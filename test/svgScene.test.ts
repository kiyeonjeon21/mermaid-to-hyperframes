import assert from "node:assert/strict";
import test from "node:test";
import { extractSvgScene } from "../src/svgScene.js";

test("extracts mermaid flowchart svg scene", () => {
  const svg = `<svg id="my-svg" viewBox="0 0 200 120" style="max-width: 200px; background-color: white;" xmlns="http://www.w3.org/2000/svg">
    <g class="root">
      <g class="edgePaths"><path id="my-svg-L_A_B_0" class="flowchart-link" data-id="L_A_B_0" /></g>
      <g class="edgeLabels"><g class="edgeLabel"><g class="label" data-id="L_A_B_0"><text>go</text></g></g></g>
      <g class="nodes">
        <g class="node default" id="my-svg-flowchart-A-0"><text>A label</text></g>
        <g class="node default" id="my-svg-flowchart-B-1"><text>B label</text></g>
      </g>
    </g>
  </svg>`;

  const scene = extractSvgScene(svg);
  assert.deepEqual(scene.viewBox, { x: 0, y: 0, width: 200, height: 120 });
  assert.equal(scene.nodes.length, 2);
  assert.equal(scene.nodes[0]?.rawId, "A");
  assert.equal(scene.edges[0]?.label, "go");
  assert.match(scene.svg, /preserveAspectRatio/);
  assert.doesNotMatch(scene.svg, /background-color: white/);
});

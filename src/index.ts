import type { CliOptions, MotionPlan, SvgScene } from "./types.js";
import { assertFlowchartSource, scanFlowchart } from "./flowScanner.js";
import { renderMermaidSvg } from "./mermaidRenderer.js";
import { extractSvgScene } from "./svgScene.js";
import { createMotionPlan } from "./motionPlan.js";
import { maybeRunHyperframes, readSource, writeProject } from "./projectWriter.js";

export async function convert(options: CliOptions): Promise<{ scene: SvgScene; plan: MotionPlan }> {
  const source = await readSource(options.inputPath);
  assertFlowchartSource(source);
  const graph = scanFlowchart(source);
  const rawSvg = await renderMermaidSvg(source);
  const scene = extractSvgScene(rawSvg, options.strict);
  const plan = createMotionPlan(scene, graph, {
    preset: options.preset,
    resolution: options.resolution,
    duration: options.duration,
    captions: options.captions,
    kenBurns: options.kenBurns,
  });
  await writeProject(options, source, scene, plan);
  await maybeRunHyperframes(options);
  return { scene, plan };
}

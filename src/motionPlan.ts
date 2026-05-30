import type { FlowGraph, MotionPlan, MotionStep, Preset, Resolution, SvgScene } from "./types.js";

const STAGE = {
  landscape: { width: 1920, height: 1080 },
  portrait: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
} as const;

const FIT_STAGE_TARGET_PIXELS = 1920 * 1080;
const FIT_STAGE_MAX_EDGE = 2160;
const FIT_STAGE_MIN_EDGE = 540;

export function createMotionPlan(
  scene: SvgScene,
  graph: FlowGraph,
  options: {
    preset: Preset;
    resolution: Resolution;
    duration: "auto" | number;
    captions: boolean;
    kenBurns: boolean;
  },
): MotionPlan {
  const edges = attachSemanticEdges(scene, graph);
  const nodesByRawId = new Map(scene.nodes.map((node) => [node.rawId, node]));
  const steps: MotionStep[] = [];
  const seenNodes = new Set<string>();
  let at = 0.4;

  const revealNode = (rawId: string, caption?: string): void => {
    const node = nodesByRawId.get(rawId);
    if (!node || seenNodes.has(node.rawId)) return;
    steps.push({
      kind: "node",
      id: node.rawId,
      selector: node.selector,
      label: node.label,
      caption: caption ?? node.label,
      at,
      duration: 0.42,
      focusSelector: node.selector,
    });
    seenNodes.add(node.rawId);
    at += 0.34;
  };

  if (edges[0]?.source) {
    revealNode(edges[0].source);
  } else if (scene.nodes[0]) {
    revealNode(scene.nodes[0].rawId);
  }

  for (const edge of edges) {
    if (edge.source) revealNode(edge.source);
    const sourceLabel = edge.source ? nodesByRawId.get(edge.source)?.label : undefined;
    const targetLabel = edge.target ? nodesByRawId.get(edge.target)?.label : undefined;
    const caption = formatCaption(sourceLabel, edge.label, targetLabel);

    steps.push({
      kind: "edge",
      id: edge.dataId,
      selector: edge.selector,
      label: edge.label,
      caption,
      at,
      duration: 0.52,
      focusSelector: edge.selector,
    });
    at += 0.48;

    if (edge.labelSelector && edge.label.trim()) {
      steps.push({
        kind: "edge",
        id: `${edge.dataId}:label`,
        selector: edge.labelSelector,
        label: edge.label,
        caption,
        at: at - 0.18,
        duration: 0.24,
        focusSelector: edge.selector,
      });
    }

    if (edge.target) revealNode(edge.target, targetLabel);
  }

  for (const node of scene.nodes) {
    revealNode(node.rawId);
  }

  const autoDuration = clamp(6, 24, Math.max(at + 1.4, 1.2 + scene.nodes.length * 0.2 + edges.length * 0.55));
  const duration = options.duration === "auto" ? round(autoDuration) : options.duration;
  compressStepsToDuration(steps, duration);

  return {
    version: 1,
    preset: options.preset,
    resolution: options.resolution,
    duration,
    captions: options.captions,
    kenBurns: options.kenBurns,
    stage: stageForResolution(options.resolution, scene),
    scene: {
      viewBox: scene.viewBox,
      nodeCount: scene.nodes.length,
      edgeCount: scene.edges.length,
    },
    steps,
  };
}

function stageForResolution(resolution: Resolution, scene: SvgScene): { width: number; height: number } {
  if (resolution !== "fit") return STAGE[resolution];

  const aspect = clamp(0.25, 4, scene.viewBox.width / Math.max(1, scene.viewBox.height));
  let width = Math.sqrt(FIT_STAGE_TARGET_PIXELS * aspect);
  let height = width / aspect;

  const maxEdge = Math.max(width, height);
  if (maxEdge > FIT_STAGE_MAX_EDGE) {
    const scale = FIT_STAGE_MAX_EDGE / maxEdge;
    width *= scale;
    height *= scale;
  }

  const minEdge = Math.min(width, height);
  if (minEdge < FIT_STAGE_MIN_EDGE) {
    const scale = FIT_STAGE_MIN_EDGE / minEdge;
    if (Math.max(width, height) * scale <= FIT_STAGE_MAX_EDGE) {
      width *= scale;
      height *= scale;
    }
  }

  return {
    width: even(width),
    height: even(height),
  };
}

function attachSemanticEdges(scene: SvgScene, graph: FlowGraph) {
  return scene.edges.map((edge, index) => ({
    ...edge,
    source: graph.edges[index]?.source,
    target: graph.edges[index]?.target,
    label: edge.label || graph.edges[index]?.label || "",
  }));
}

function formatCaption(source?: string, edge?: string, target?: string): string {
  if (source && target && edge) return `${source} -> ${edge} -> ${target}`;
  if (source && target) return `${source} -> ${target}`;
  return target ?? source ?? edge ?? "";
}

function compressStepsToDuration(steps: MotionStep[], duration: number): void {
  if (steps.length === 0) return;
  const maxEnd = Math.max(...steps.map((step) => step.at + step.duration));
  const available = Math.max(1, duration - 0.9);
  if (maxEnd <= available) return;
  const factor = available / maxEnd;
  for (const step of steps) {
    step.at = round(step.at * factor);
    step.duration = round(Math.max(0.18, step.duration * factor));
  }
}

function clamp(min: number, max: number, value: number): number {
  return Math.min(max, Math.max(min, value));
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function even(value: number): number {
  return Math.max(2, Math.round(value / 2) * 2);
}

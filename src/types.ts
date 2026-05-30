export type Resolution = "fit" | "landscape" | "portrait" | "square";

export type Preset = "cinematic-light" | "paper" | "dark-neon";

export interface CliOptions {
  inputPath: string;
  outDir: string;
  preset: Preset;
  resolution: Resolution;
  duration: "auto" | number;
  captions: boolean;
  kenBurns: boolean;
  render: boolean;
  open: boolean;
  strict: boolean;
}

export interface FlowEdge {
  source: string;
  target: string;
  label?: string;
}

export interface FlowGraph {
  direction?: string;
  edges: FlowEdge[];
  nodeIds: string[];
}

export interface SvgNode {
  rawId: string;
  svgId: string;
  label: string;
  selector: string;
  order: number;
}

export interface SvgEdge {
  svgId: string;
  dataId: string;
  label: string;
  selector: string;
  labelSelector?: string;
  source?: string;
  target?: string;
  order: number;
}

export interface SvgScene {
  svg: string;
  viewBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  nodes: SvgNode[];
  edges: SvgEdge[];
}

export interface MotionStep {
  kind: "node" | "edge";
  id: string;
  selector: string;
  label: string;
  caption: string;
  at: number;
  duration: number;
  focusSelector: string;
}

export interface MotionPlan {
  version: 1;
  preset: Preset;
  resolution: Resolution;
  duration: number;
  captions: boolean;
  kenBurns: boolean;
  stage: {
    width: number;
    height: number;
  };
  scene: {
    viewBox: SvgScene["viewBox"];
    nodeCount: number;
    edgeCount: number;
  };
  steps: MotionStep[];
}

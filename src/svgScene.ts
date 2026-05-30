import { DOMParser } from "linkedom";
import type { SvgEdge, SvgNode, SvgScene } from "./types.js";
import { UserFacingError } from "./errors.js";

export function extractSvgScene(rawSvg: string, strict = false): SvgScene {
  const doc = new DOMParser().parseFromString(rawSvg, "image/svg+xml") as unknown as Document;
  const svg = doc.querySelector("svg");
  if (!svg) throw new UserFacingError("Rendered Mermaid output did not contain an <svg>.", 2);

  normalizeSvg(svg);
  const viewBox = parseViewBox(svg.getAttribute("viewBox"));
  const nodes = [...doc.querySelectorAll(".nodes > g.node")].map((node, index) =>
    parseSvgNode(node, index),
  );
  const edges = [...doc.querySelectorAll(".edgePaths path.flowchart-link")].map((edge, index) =>
    parseSvgEdge(doc, edge, index),
  );

  if (strict && (nodes.length === 0 || edges.length === 0)) {
    throw new UserFacingError("Could not extract nodes and edges from Mermaid SVG.", 2);
  }

  return {
    svg: svg.outerHTML,
    viewBox,
    nodes,
    edges,
  };
}

function normalizeSvg(svg: Element): void {
  svg.setAttribute("class", `${svg.getAttribute("class") ?? ""} m2h-svg`.trim());
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", "100%");
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");

  const style = svg.getAttribute("style");
  if (style) {
    svg.setAttribute(
      "style",
      style
        .split(";")
        .map((item) => item.trim())
        .filter((item) => item && !/^background(?:-color)?:/i.test(item))
        .join("; "),
    );
  }

  for (const script of Array.from(svg.querySelectorAll("script"))) {
    script.remove();
  }

  for (const styleEl of Array.from(svg.querySelectorAll("style"))) {
    styleEl.textContent = (styleEl.textContent ?? "")
      .replace(/"trebuchet ms",verdana,arial,sans-serif/gi, "sans-serif")
      .replace(/trebuchet ms,verdana,arial,sans-serif/gi, "sans-serif");
  }
}

function parseViewBox(viewBox: string | null): SvgScene["viewBox"] {
  if (!viewBox) throw new UserFacingError("Rendered Mermaid SVG is missing a viewBox.", 2);
  const [x, y, width, height] = viewBox.split(/\s+/).map(Number);
  if (![x, y, width, height].every((n) => Number.isFinite(n))) {
    throw new UserFacingError(`Invalid SVG viewBox: ${viewBox}`, 2);
  }
  return { x, y, width, height };
}

function parseSvgNode(node: Element, order: number): SvgNode {
  const svgId = node.getAttribute("id") ?? `node-${order}`;
  return {
    rawId: rawIdFromSvgNodeId(svgId),
    svgId,
    label: compactText(node.textContent ?? ""),
    selector: cssId(svgId),
    order,
  };
}

function parseSvgEdge(doc: Document, edge: Element, order: number): SvgEdge {
  const svgId = edge.getAttribute("id") ?? `edge-${order}`;
  const dataId = edge.getAttribute("data-id") ?? svgId;
  const labelElement = doc.querySelector(`.edgeLabels .label[data-id="${escapeAttribute(dataId)}"]`);
  return {
    svgId,
    dataId,
    label: compactText(labelElement?.textContent ?? ""),
    selector: cssId(svgId),
    labelSelector: labelElement ? `.edgeLabels .label[data-id="${cssString(dataId)}"]` : undefined,
    order,
  };
}

function rawIdFromSvgNodeId(svgId: string): string {
  const match = svgId.match(/flowchart-(.+)-\d+$/);
  return match?.[1] ?? svgId;
}

function compactText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function cssId(id: string): string {
  return `#${cssString(id)}`;
}

function cssString(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function escapeAttribute(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

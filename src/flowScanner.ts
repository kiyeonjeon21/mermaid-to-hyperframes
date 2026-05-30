import type { FlowEdge, FlowGraph } from "./types.js";
import { UserFacingError } from "./errors.js";

const DECLARATION_RE = /^\s*(flowchart|graph)\s*([A-Z]{2})?\b/i;
const NODE_REF_RE = /^\s*([A-Za-z0-9_\-:.]+)\s*(?:@[^-\s]+)?\s*(?:[\[\(\{<][\s\S]*)?$/;

export function assertFlowchartSource(source: string): void {
  if (!findDeclaration(source)) {
    throw new UserFacingError("Only Mermaid flowchart/graph diagrams are supported in v1.", 1);
  }
}

export function scanFlowchart(source: string): FlowGraph {
  const declaration = findDeclaration(source);
  if (!declaration) {
    return { edges: [], nodeIds: [] };
  }

  const edges: FlowEdge[] = [];
  const nodeIds = new Set<string>();
  const statements = splitStatements(stripFrontmatter(source));

  for (const statement of statements) {
    const line = cleanStatement(statement);
    if (!line || DECLARATION_RE.test(line) || /^subgraph\b/i.test(line) || /^end\b/i.test(line)) {
      continue;
    }

    const parsedEdges = parseEdgesFromStatement(line);
    for (const edge of parsedEdges) {
      edges.push(edge);
      nodeIds.add(edge.source);
      nodeIds.add(edge.target);
    }

    if (parsedEdges.length === 0) {
      const node = parseNodeRef(line);
      if (node) nodeIds.add(node);
    }
  }

  return {
    direction: declaration.direction,
    edges,
    nodeIds: [...nodeIds],
  };
}

function findDeclaration(source: string): { direction?: string } | null {
  for (const line of stripFrontmatter(source).split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("%%") || trimmed.startsWith("---")) continue;
    const match = trimmed.match(DECLARATION_RE);
    if (match) return { direction: match[2] };
  }
  return null;
}

function stripFrontmatter(source: string): string {
  const lines = source.split(/\r?\n/);
  if (lines[0]?.trim() !== "---") return source;
  const endIndex = lines.slice(1).findIndex((line) => line.trim() === "---");
  if (endIndex === -1) return source;
  return lines.slice(endIndex + 2).join("\n");
}

function splitStatements(source: string): string[] {
  return source
    .split(/\r?\n|;/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function cleanStatement(statement: string): string {
  const commentIndex = statement.indexOf("%%");
  return (commentIndex >= 0 ? statement.slice(0, commentIndex) : statement).trim();
}

function parseEdgesFromStatement(statement: string): FlowEdge[] {
  const normalized = normalizePipeLabels(statement);
  const parts = normalized.split(edgeTokenRegex()).filter((part) => part.trim());
  if (parts.length < 3) return [];

  const edges: FlowEdge[] = [];
  let sources = parseNodeRefs(parts[0]);
  if (sources.length === 0) return [];

  for (let i = 1; i < parts.length - 1; i += 2) {
    const token = parts[i] ?? "";
    const targets = parseNodeRefs(parts[i + 1] ?? "");
    if (targets.length === 0) break;
    for (const source of sources) {
      for (const target of targets) {
        edges.push({ source, target, label: parseEdgeLabel(token) });
      }
    }
    sources = targets;
  }
  return edges;
}

function normalizePipeLabels(statement: string): string {
  return statement
    .replace(/(--+)([ox>]?)\|([^|]+)\|/g, "$1 $3 $1$2")
    .replace(/(==+)([ox>]?)\|([^|]+)\|/g, "$1 $3 $1$2")
    .replace(/(-\.+-)([ox>]?)\|([^|]+)\|/g, "$1 $3 $1$2");
}

function edgeTokenRegex(): RegExp {
  return /(\s*(?:[ox<]?-{1,}\s+[^-=|>.]+\s+-{1,}[ox>]?|[ox<]?={2,}\s+[^=|>]+\s+={2,}[ox>]?|[ox<]?-{1,}\.{1,}-{1,}[ox>]?|[ox<]?-{1,}[ox>]?|[ox<]?={2,}[ox>]?)\s*)/i;
}

function parseNodeRef(raw: string): string | null {
  const compact = raw.trim();
  if (!compact) return null;
  const withoutClass = compact.replace(/:::[A-Za-z0-9_-]+$/, "");
  const match = withoutClass.match(NODE_REF_RE);
  return match?.[1] ?? null;
}

function parseNodeRefs(raw: string): string[] {
  return splitTopLevel(raw, "&")
    .map((part) => parseNodeRef(part))
    .filter((node): node is string => Boolean(node));
}

function splitTopLevel(value: string, delimiter: string): string[] {
  const parts: string[] = [];
  let start = 0;
  let depth = 0;
  let quote: string | null = null;

  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    if (quote) {
      if (char === "\\") index += 1;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      continue;
    }
    if (char === "[" || char === "(" || char === "{" || char === "<") {
      depth += 1;
      continue;
    }
    if (char === "]" || char === ")" || char === "}" || char === ">") {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (char === delimiter && depth === 0) {
      parts.push(value.slice(start, index));
      start = index + 1;
    }
  }

  parts.push(value.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

function parseEdgeLabel(token: string): string | undefined {
  const pipe = token.match(/\|([^|]+)\|/);
  if (pipe?.[1]) return pipe[1].trim();
  if (/^[\sox<>=.\-]+$/i.test(token)) return undefined;

  const inline = token
    .replace(/[<>=.\-]+/g, " ")
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" ");
  return inline || undefined;
}

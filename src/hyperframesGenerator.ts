import type { MotionPlan, Preset, SvgScene } from "./types.js";

const PRESET_CSS: Record<Preset, string> = {
  "cinematic-light": `
    --bg: #f6f7fb;
    --grid: rgba(35, 42, 68, 0.08);
    --node-fill: #ffffff;
    --node-stroke: #2563eb;
    --edge: #1f2937;
    --accent: #f59e0b;
    --caption-bg: rgba(255, 255, 255, 0.82);
    --caption-text: #111827;
  `,
  paper: `
    --bg: #fbfaf5;
    --grid: rgba(91, 76, 58, 0.12);
    --node-fill: #fffdf6;
    --node-stroke: #2f6f62;
    --edge: #2a2f2d;
    --accent: #c2410c;
    --caption-bg: rgba(255, 253, 246, 0.88);
    --caption-text: #1f2933;
  `,
  "dark-neon": `
    --bg: #090b12;
    --grid: rgba(148, 163, 184, 0.12);
    --node-fill: #101827;
    --node-stroke: #22d3ee;
    --edge: #d6f5ff;
    --accent: #f472b6;
    --caption-bg: rgba(9, 11, 18, 0.78);
    --caption-text: #f8fafc;
  `,
};

export function generateHyperframesHtml(scene: SvgScene, plan: MotionPlan): string {
  const { width, height } = plan.stage;
  const vb = plan.scene.viewBox;
  const initial = computeFitTransform(width, height, vb, plan.captions);
  const kenBurns = computeKenBurnsTransform(width, height, vb, initial, plan.captions, plan.resolution);
  const captionCss = plan.captions
    ? `
      #step-caption {
        position: absolute;
        left: 50%;
        bottom: ${Math.round(height * 0.07)}px;
        min-width: min(920px, 80%);
        max-width: 86%;
        min-height: 76px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px 28px;
        border: 1px solid rgba(148, 163, 184, 0.3);
        border-radius: 8px;
        background: var(--caption-bg);
        color: var(--caption-text);
        font-size: 34px;
        font-weight: 700;
        line-height: 1.15;
        text-align: center;
        backdrop-filter: blur(16px);
        box-shadow: 0 18px 50px rgba(15, 23, 42, 0.16);
      }
      #step-caption span {
        display: block;
        overflow-wrap: anywhere;
      }`
    : "";
  const captionHtml = plan.captions
    ? `
      <div id="step-caption" class="clip" data-start="0" data-duration="${plan.duration}" data-track-index="1">
        <span></span>
      </div>`
    : "";
  const captionRuntime = plan.captions
    ? `
        const caption = document.querySelector("#step-caption span");

        function setCaption(text) {
          caption.textContent = text || "";
        }`
    : "";
  const captionInitialTween = plan.captions
    ? `
        gsap.set("#step-caption", { opacity: 0, y: 18, xPercent: -50 });
        tl.to("#step-caption", { opacity: 1, y: 0, xPercent: -50, duration: 0.35, ease: "power2.out", overwrite: "auto" }, 0.2);`
    : "";
  const captionStepCall = plan.captions
    ? `
          tl.call(setCaption, [step.caption], step.at);`
    : "";
  const captionOutroTween = plan.captions
    ? `
        tl.to("#step-caption", { opacity: 0, y: 18, xPercent: -50, duration: 0.35, ease: "power2.in", overwrite: "auto" }, Math.max(0, plan.duration - 0.55));`
    : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${width}, height=${height}" />
    <title>Mermaid Motion Graphic</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
    <style>
      * { box-sizing: border-box; }
      html, body {
        margin: 0;
        width: ${width}px;
        height: ${height}px;
        overflow: hidden;
        background: var(--bg);
        font-family: Inter, sans-serif;
      }
      #root {
        ${PRESET_CSS[plan.preset]}
        position: relative;
        width: ${width}px;
        height: ${height}px;
        overflow: hidden;
        background:
          linear-gradient(var(--grid) 1px, transparent 1px),
          linear-gradient(90deg, var(--grid) 1px, transparent 1px),
          var(--bg);
        background-size: 40px 40px;
      }
      #diagram-viewport {
        position: absolute;
        inset: 0;
        overflow: hidden;
      }
      #diagram-canvas {
        position: absolute;
        left: 0;
        top: 0;
        width: ${vb.width}px;
        height: ${vb.height}px;
        transform-origin: 0 0;
        will-change: transform;
      }
      #diagram-canvas svg {
        width: ${vb.width}px;
        height: ${vb.height}px;
        overflow: visible;
      }
      #diagram-canvas .node rect,
      #diagram-canvas .node circle,
      #diagram-canvas .node ellipse,
      #diagram-canvas .node polygon,
      #diagram-canvas .node path {
        fill: var(--node-fill) !important;
        stroke: var(--node-stroke) !important;
        stroke-width: 2px !important;
        filter: drop-shadow(0 12px 22px rgba(15, 23, 42, 0.15));
      }
      #diagram-canvas .flowchart-link {
        stroke: var(--edge) !important;
        stroke-width: 2.8px !important;
      }
      #diagram-canvas .marker,
      #diagram-canvas .arrowMarkerPath {
        fill: var(--edge) !important;
        stroke: var(--edge) !important;
      }
      #diagram-canvas .node.active rect,
      #diagram-canvas .node.active circle,
      #diagram-canvas .node.active ellipse,
      #diagram-canvas .node.active polygon,
      #diagram-canvas .node.active path {
        stroke: var(--accent) !important;
        filter: drop-shadow(0 0 18px color-mix(in srgb, var(--accent), transparent 40%));
      }
      #diagram-canvas .flowchart-link.active {
        stroke: var(--accent) !important;
      }
      ${captionCss}
      #vignette {
        position: absolute;
        inset: 0;
        pointer-events: none;
        box-shadow: inset 0 0 180px rgba(15, 23, 42, 0.16);
      }
    </style>
  </head>
  <body>
    <div
      id="root"
      data-composition-id="main"
      data-start="0"
      data-duration="${plan.duration}"
      data-width="${width}"
      data-height="${height}"
    >
      <div id="diagram-viewport">
        <div id="diagram-canvas">
          ${scene.svg}
        </div>
      </div>
      ${captionHtml}
      <div id="vignette"></div>
    </div>

    <script>
      (function () {
        const plan = ${jsonForHtml(plan)};
        const initial = ${jsonForHtml(initial)};
        const kenBurns = ${jsonForHtml(kenBurns)};
        const canvas = document.querySelector("#diagram-canvas");
        const tl = gsap.timeline({ paused: true });
        ${captionRuntime}

        gsap.set(canvas, { x: initial.x, y: initial.y, scale: initial.scale });
        gsap.set("#diagram-canvas .nodes > g.node", {
          opacity: 0,
          scale: 0.82,
          transformOrigin: "50% 50%"
        });
        gsap.set("#diagram-canvas .edgeLabels .label", { opacity: 0 });
        document.querySelectorAll("#diagram-canvas .edgePaths path.flowchart-link").forEach((path) => {
          const length = Math.max(1, path.getTotalLength ? path.getTotalLength() : 800);
          gsap.set(path, { strokeDasharray: length, strokeDashoffset: length, opacity: 0 });
        });
        if (plan.kenBurns) {
          const zoomInEnd = Math.min(plan.duration * 0.22, 3.4);
          const zoomOutStart = Math.max(zoomInEnd + 0.2, plan.duration * 0.76);
          const zoomOutDuration = Math.max(0.1, plan.duration - zoomOutStart - 0.15);
          gsap.set(canvas, { x: kenBurns.fit.x, y: kenBurns.fit.y, scale: kenBurns.fit.scale });
          tl.to(canvas, {
            x: kenBurns.start.x,
            y: kenBurns.start.y,
            scale: kenBurns.start.scale,
            duration: zoomInEnd,
            ease: "power2.inOut"
          }, 0.05);
          tl.to(canvas, {
            x: kenBurns.finish.x,
            y: kenBurns.finish.y,
            scale: kenBurns.finish.scale,
            duration: Math.max(0.1, zoomOutStart - zoomInEnd),
            ease: "sine.inOut"
          }, zoomInEnd);
          tl.to(canvas, {
            x: kenBurns.fit.x,
            y: kenBurns.fit.y,
            scale: kenBurns.fit.scale,
            duration: zoomOutDuration,
            ease: "power2.inOut"
          }, zoomOutStart);
        }
        ${captionInitialTween}

        for (const step of plan.steps) {
          ${captionStepCall}
          tl.call(() => {
            document.querySelectorAll(".active").forEach((el) => el.classList.remove("active"));
            document.querySelector(step.selector)?.classList.add("active");
          }, [], step.at);

          if (step.kind === "node") {
            tl.to(step.selector, {
              opacity: 1,
              scale: 1,
              duration: step.duration,
              ease: "back.out(1.7)"
            }, step.at);
          } else if (step.id.endsWith(":label")) {
            tl.to(step.selector, { opacity: 1, duration: step.duration, ease: "power2.out" }, step.at);
          } else {
            tl.to(step.selector, {
              strokeDashoffset: 0,
              opacity: 1,
              duration: step.duration,
              ease: "none"
            }, step.at);
          }
        }
        ${captionOutroTween}
        tl.set({}, {}, plan.duration);

        window.__timelines = window.__timelines || {};
        window.__timelines["main"] = tl;
      })();
    </script>
  </body>
</html>
`;
}

interface Transform {
  x: number;
  y: number;
  scale: number;
}

interface ViewBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

function computeFitTransform(
  stageWidth: number,
  stageHeight: number,
  viewBox: ViewBox,
  captions: boolean,
): Transform {
  const widthRatio = captions ? 0.84 : 0.9;
  const heightRatio = captions ? 0.62 : 0.9;
  const centerYRatio = captions ? 0.43 : 0.5;
  const maxScale = captions ? 2.2 : 2.8;
  const scale = Math.min(
    (stageWidth * widthRatio) / viewBox.width,
    (stageHeight * heightRatio) / viewBox.height,
    maxScale,
  );
  return {
    x: round((stageWidth - viewBox.width * scale) / 2 - viewBox.x * scale),
    y: round(stageHeight * centerYRatio - (viewBox.y + viewBox.height / 2) * scale),
    scale: round(scale),
  };
}

function computeKenBurnsTransform(
  stageWidth: number,
  stageHeight: number,
  viewBox: ViewBox,
  fit: Transform,
  captions: boolean,
  resolution: MotionPlan["resolution"],
): { fit: Transform; start: Transform; finish: Transform } {
  const isVertical = viewBox.height / Math.max(1, viewBox.width) >= stageHeight / stageWidth;
  const targetScale = isVertical
    ? (stageWidth * (captions ? 0.6 : 0.68)) / viewBox.width
    : (stageHeight * (captions ? 0.64 : 0.74)) / viewBox.height;
  const minimumZoom = fit.scale * (resolution === "fit" ? 1.22 : 1.45);
  const zoomCap = Math.max(minimumZoom, captions ? 1.85 : 2.15);
  const cropRatio = resolution === "fit" ? 1.12 : 1.22;
  const cropZoomCap = isVertical
    ? (stageWidth * cropRatio) / viewBox.width
    : (stageHeight * cropRatio) / viewBox.height;
  const boundedZoomCap = Math.max(fit.scale * 1.12, Math.min(zoomCap, cropZoomCap));
  const focusZoom = Math.max(
    fit.scale,
    Math.min(Math.max(minimumZoom, targetScale), fit.scale * 3.5, boundedZoomCap),
  );
  const startZoom = round(Math.max(fit.scale * 1.18, focusZoom * 0.88));
  const finishZoom = round(Math.max(startZoom + 0.04, Math.min(focusZoom * 1.08, fit.scale * 3.7, boundedZoomCap)));
  const horizontalOverflow = Math.max(0, viewBox.width * finishZoom - stageWidth);
  const verticalOverflow = Math.max(0, viewBox.height * finishZoom - stageHeight);
  const topMargin = stageHeight * (captions ? 0.12 : 0.08);
  const bottomMargin = stageHeight * (captions ? 0.24 : 0.08);
  const sideMargin = stageWidth * 0.08;
  const centerX = (zoom: number) => round((stageWidth - viewBox.width * zoom) / 2 - viewBox.x * zoom);
  const centerY = (zoom: number) => round((stageHeight - viewBox.height * zoom) / 2 - viewBox.y * zoom);

  if (verticalOverflow >= horizontalOverflow) {
    return {
      fit,
      start: {
        x: centerX(startZoom),
        y: round(topMargin - viewBox.y * startZoom),
        scale: startZoom,
      },
      finish: {
        x: centerX(finishZoom),
        y: round(stageHeight - bottomMargin - (viewBox.y + viewBox.height) * finishZoom),
        scale: finishZoom,
      },
    };
  }

  return {
    fit,
    start: {
      x: round(sideMargin - viewBox.x * startZoom),
      y: centerY(startZoom),
      scale: startZoom,
    },
    finish: {
      x: round(stageWidth - sideMargin - (viewBox.x + viewBox.width) * finishZoom),
      y: centerY(finishZoom),
      scale: finishZoom,
    },
  };
}

function jsonForHtml(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

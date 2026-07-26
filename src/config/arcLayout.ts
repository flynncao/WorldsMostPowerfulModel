/**
 * Arc layout — single source of truth for the curved provider baseline.
 *
 * The arc is a single quadratic Bezier in unit space (0..1 on both axes):
 *   B(t) = (1-t)^2 * P0 + 2(1-t)t * P1 + t^2 * P2
 *
 * With the control points below, x(t) = 0.10 + 0.80t exactly, and the apex
 * sits at y = 0.36 when t = 0.5 — so nodes computed from B(t) land exactly
 * on the drawn baseline.
 *
 * Consumed by BOTH:
 * - DOM rendering (percent positioning of arc nodes + SVG baseline path)
 * - canvas PNG export (control points scaled by canvas width/height)
 */

export type ArcPosition = {
  x: number;
  y: number;
  width: number;
};

export type ArcPoint = {
  x: number;
  y: number;
};

export const arcStart: ArcPoint = { x: 0.1, y: 0.66 };
export const arcControl: ArcPoint = { x: 0.5, y: 0.06 };
export const arcEnd: ArcPoint = { x: 0.9, y: 0.66 };

const minNodeWidth = 0.1;
const maxNodeWidth = 0.22;

export function arcPointAt(t: number): ArcPoint {
  const inverse = 1 - t;
  return {
    x: inverse * inverse * arcStart.x + 2 * inverse * t * arcControl.x + t * t * arcEnd.x,
    y: inverse * inverse * arcStart.y + 2 * inverse * t * arcControl.y + t * t * arcEnd.y,
  };
}

export function computeArcPositions(count: number): ArcPosition[] {
  if (count <= 0) {
    return [];
  }

  const width = Math.max(minNodeWidth, Math.min(maxNodeWidth, 0.9 / count));

  return Array.from({ length: count }, (_, index) => {
    const t = count === 1 ? 0.5 : index / (count - 1);
    const point = arcPointAt(t);

    return { x: point.x, y: point.y, width };
  });
}

export function buildArcBaselinePath(viewBoxSize: number): string {
  const p0x = arcStart.x * viewBoxSize;
  const p0y = arcStart.y * viewBoxSize;
  const p1x = arcControl.x * viewBoxSize;
  const p1y = arcControl.y * viewBoxSize;
  const p2x = arcEnd.x * viewBoxSize;
  const p2y = arcEnd.y * viewBoxSize;

  return `M ${p0x} ${p0y} Q ${p1x} ${p1y} ${p2x} ${p2y}`;
}

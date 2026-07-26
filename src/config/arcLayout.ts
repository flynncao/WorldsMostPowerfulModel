/**
 * Arc layout — single source of truth for the curved provider baseline.
 *
 * The arc is a single quadratic Bezier in unit space (0..1 on both axes):
 *   B(t) = (1-t)^2 * P0 + 2(1-t)t * P1 + t^2 * P2
 *
 * Nodes are distributed uniformly by arc length (not by t), so spacing stays
 * even along the curve for any roster size.
 *
 * Consumed by BOTH:
 * - DOM rendering (percent positioning of arc nodes + SVG baseline path)
 * - canvas PNG export (control points scaled by the export dimensions)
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

export const arcStart: ArcPoint = { x: 0.08, y: 0.82 };
export const arcControl: ArcPoint = { x: 0.5, y: -0.1 };
export const arcEnd: ArcPoint = { x: 0.92, y: 0.82 };

/** The arc stage renders 16:10 in both the DOM and the PNG export. */
export const arcStage = { width: 1440, height: 900 } as const;

const minNodeWidth = 0.074;
const maxNodeWidth = 0.14;
const arcSampleCount = 240;

export function arcPointAt(t: number): ArcPoint {
  const inverse = 1 - t;
  return {
    x: inverse * inverse * arcStart.x + 2 * inverse * t * arcControl.x + t * t * arcEnd.x,
    y: inverse * inverse * arcStart.y + 2 * inverse * t * arcControl.y + t * t * arcEnd.y,
  };
}

/**
 * Cumulative-length lookup table used to convert a normalized arc-length
 * fraction into the Bezier parameter t. Lengths are measured in stage space
 * so the 16:10 aspect does not skew spacing.
 */
const arcLengths: number[] = (() => {
  const lengths = [0];
  let previous = arcPointAt(0);
  for (let i = 1; i <= arcSampleCount; i += 1) {
    const point = arcPointAt(i / arcSampleCount);
    const dx = (point.x - previous.x) * arcStage.width;
    const dy = (point.y - previous.y) * arcStage.height;
    lengths.push(lengths[i - 1] + Math.hypot(dx, dy));
    previous = point;
  }
  return lengths;
})();

function arcParameterAtLengthFraction(fraction: number): number {
  const target = fraction * arcLengths[arcSampleCount];
  let low = 0;
  let high = arcSampleCount;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (arcLengths[mid] < target) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  if (low === 0) {
    return 0;
  }
  const before = arcLengths[low - 1];
  const segment = arcLengths[low] - before;
  const within = segment > 0 ? (target - before) / segment : 0;
  return (low - 1 + within) / arcSampleCount;
}

export function computeArcPositions(count: number): ArcPosition[] {
  if (count <= 0) {
    return [];
  }

  const width = Math.max(minNodeWidth, Math.min(maxNodeWidth, 0.82 / count));

  return Array.from({ length: count }, (_, index) => {
    const fraction = count === 1 ? 0.5 : index / (count - 1);
    const point = arcPointAt(arcParameterAtLengthFraction(fraction));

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

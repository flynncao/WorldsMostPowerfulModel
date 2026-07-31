export type CirclePosition = {
  x: number;
  y: number;
  width: number;
  angle: number;
};

export type CircleArrow = {
  id: string;
  path: string;
  endX: number;
  endY: number;
  endAngle: number;
};

export const circleStage = { width: 1000, height: 1000 } as const;

const center = 0.5;
const radius = 0.36;

function nodeWidth(count: number): number {
  if (count <= 4) return 0.24;
  if (count <= 6) return 0.2;
  return 0.16;
}

/**
 * Places the active providers on one true circle, starting at twelve o'clock.
 * Filtering changes the angular spacing, but never changes the circle itself.
 */
export function computeCirclePositions(count: number): CirclePosition[] {
  if (count <= 0) return [];

  const width = nodeWidth(count);
  return Array.from({ length: count }, (_, index) => {
    const angle = -Math.PI / 2 + (index * Math.PI * 2) / count;
    return {
      x: center + Math.cos(angle) * radius,
      y: center + Math.sin(angle) * radius,
      width,
      angle,
    };
  });
}

/** Builds separated clockwise SVG arcs between adjacent provider images. */
export function buildCircleArrowPaths(
  positions: readonly CirclePosition[],
  viewBoxSize: number,
): CircleArrow[] {
  if (positions.length < 2) return [];

  const step = (Math.PI * 2) / positions.length;
  const gap = Math.min(step * 0.42, Math.asin((positions[0].width * 0.56) / radius));
  const radiusInPixels = radius * viewBoxSize;

  return positions.map((position, index) => {
    const next = positions[(index + 1) % positions.length];
    const startAngle = position.angle + gap;
    const endAngle = next.angle - gap;
    const startX = (center + Math.cos(startAngle) * radius) * viewBoxSize;
    const startY = (center + Math.sin(startAngle) * radius) * viewBoxSize;
    const endX = (center + Math.cos(endAngle) * radius) * viewBoxSize;
    const endY = (center + Math.sin(endAngle) * radius) * viewBoxSize;

    return {
      id: `circle-arrow-${index}`,
      path: `M ${startX.toFixed(1)} ${startY.toFixed(1)} A ${radiusInPixels.toFixed(1)} ${radiusInPixels.toFixed(1)} 0 0 1 ${endX.toFixed(1)} ${endY.toFixed(1)}`,
      endX,
      endY,
      endAngle,
    };
  });
}

/** Mirrors the classic meme: the marker sits radially inside the winner with a stable gap. */
export function getCircleMarkerPosition(position: CirclePosition): { x: number; y: number } {
  const markerRadius = Math.max(0, radius - position.width * 1.1);
  return {
    x: center + Math.cos(position.angle) * markerRadius,
    y: center + Math.sin(position.angle) * markerRadius,
  };
}

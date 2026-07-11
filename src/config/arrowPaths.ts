import arrowPathConfig from './arrow-paths.json';

export type Point = {
  x: number;
  y: number;
};

export type ArrowCurve = {
  id: string;
  start: Point;
  control1: Point;
  control2: Point;
  end: Point;
};

export const arrowPointKeys = ['start', 'control1', 'control2', 'end'] as const;

export type ArrowPointKey = (typeof arrowPointKeys)[number];

function clonePoint(point: Point): Point {
  return { x: point.x, y: point.y };
}

export function cloneArrowCurves(curves: ArrowCurve[]): ArrowCurve[] {
  return curves.map((curve) => ({
    id: curve.id,
    start: clonePoint(curve.start),
    control1: clonePoint(curve.control1),
    control2: clonePoint(curve.control2),
    end: clonePoint(curve.end),
  }));
}

export function buildArrowPath(curve: ArrowCurve): string {
  return [
    `M ${curve.start.x} ${curve.start.y}`,
    `C ${curve.control1.x} ${curve.control1.y}, ${curve.control2.x} ${curve.control2.y}, ${curve.end.x} ${curve.end.y}`,
  ].join(' ');
}

export const defaultArrowCurves = cloneArrowCurves(arrowPathConfig as ArrowCurve[]);

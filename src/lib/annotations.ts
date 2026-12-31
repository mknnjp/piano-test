import { createSvg } from './svg.js';
import { prefersReducedMotion } from './motion.js';

export interface PenOptions {
  color?: string;
  width?: number;
  dur?: number;
  delay?: number;
}

// 赤ペンでなぞるような描画。reduce-motion 時はアニメーションしない。
export const pen = (parent: Element, pathData: string, options: PenOptions = {}): SVGPathElement => {
  const path = createSvg(
    'path',
    {
      d: pathData,
      fill: 'none',
      stroke: options.color || 'var(--red)',
      'stroke-width': options.width || 3.2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    parent,
  );
  if (!prefersReducedMotion() && path.getTotalLength) {
    const pathLength = path.getTotalLength();
    path.style.strokeDasharray = String(pathLength);
    path.style.strokeDashoffset = String(pathLength);
    path.animate([{ strokeDashoffset: String(pathLength) }, { strokeDashoffset: '0' }], {
      duration: options.dur || 260,
      delay: options.delay || 0,
      easing: 'cubic-bezier(.3,.7,.4,1)',
      fill: 'forwards',
    });
  }
  return path;
};

// 手で描いたような、少しはみ出す丸
export const handLoop = (centerX: number, centerY: number, radiusX: number, radiusY: number): string => {
  const segments = 56;
  const startAngle = -Math.PI * (0.55 + Math.random() * 0.15);
  const sweepAngle = Math.PI * 2 * 1.1;
  const phase1 = Math.random() * 6.28,
    phase2 = Math.random() * 6.28;
  const tiltAngle = ((-11 + Math.random() * 6) * Math.PI) / 180;
  const cosTilt = Math.cos(tiltAngle),
    sinTilt = Math.sin(tiltAngle);
  let pathData = '';
  for (let segmentIndex = 0; segmentIndex <= segments; segmentIndex++) {
    const progress = segmentIndex / segments,
      angle = startAngle + sweepAngle * progress;
    const radiusScale =
      1 +
      0.04 * Math.sin(2 * angle + phase1) +
      0.025 * Math.sin(3 * angle + phase2) +
      Math.max(0, progress - 0.82) * 0.45;
    const offsetX = Math.cos(angle) * radiusX * radiusScale,
      offsetY = Math.sin(angle) * radiusY * radiusScale;
    pathData +=
      (segmentIndex ? ' L' : 'M') +
      (centerX + offsetX * cosTilt - offsetY * sinTilt).toFixed(1) +
      ' ' +
      (centerY + offsetX * sinTilt + offsetY * cosTilt).toFixed(1);
  }
  return pathData;
};

export const checkMark = (centerX: number, centerY: number, scale = 1): string => {
  return (
    `M${centerX - 15 * scale} ${centerY - 1 * scale} Q${centerX - 9 * scale} ${centerY + 5 * scale} ${centerX - 4 * scale} ${centerY + 15 * scale} ` +
    `Q${centerX + 6 * scale} ${centerY - 8 * scale} ${centerX + 25 * scale} ${centerY - 27 * scale}`
  );
};

import { createSVGElement } from './svg.js';

// 譜面のインク色（line と clef と音符で共用）
export const STAFF_INK = '#111827';

export interface StaffLayout {
  lineSpacing: number;
  staffTop: number;
  staffLeft: number;
  staffWidth: number;
}

export interface StaffLineStyle {
  stroke?: string;
  strokeWidth?: number;
}

export interface ClefOptions {
  symbol: string;
  x: number;
  y: number;
  fontSize?: number;
}

export const renderStaffLines = (
  parent: SVGSVGElement | SVGGElement,
  layout: StaffLayout,
  style: StaffLineStyle = {}
): void => {
  const { lineSpacing, staffTop, staffLeft, staffWidth } = layout;
  const { stroke = STAFF_INK, strokeWidth = 2 } = style;
  for (let i = 0; i < 5; i += 1) {
    const y = staffTop + i * lineSpacing;
    const line = createSVGElement('line', {
      x1: staffLeft,
      x2: staffLeft + staffWidth,
      y1: y,
      y2: y,
      stroke,
      'stroke-width': strokeWidth
    });
    parent.appendChild(line);
  }
};

export const positionToY = (
  position: number,
  layout: Pick<StaffLayout, 'lineSpacing' | 'staffTop'>
): number => {
  return layout.staffTop + (4 - position / 2) * layout.lineSpacing;
};

export const stepToY = (
  step: number,
  layout: Pick<StaffLayout, 'lineSpacing' | 'staffTop'>
): number => {
  return layout.staffTop + step * (layout.lineSpacing / 2);
};

export const renderClef = (svg: SVGSVGElement, options: ClefOptions): void => {
  const { symbol, x, y, fontSize = 48 } = options;
  const clef = createSVGElement('text', {
    x,
    y,
    'font-size': String(fontSize),
    fill: STAFF_INK
  });
  clef.textContent = symbol;
  svg.appendChild(clef);
};
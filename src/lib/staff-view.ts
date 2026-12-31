import { createSvg } from './svg.js';
import { CLEFS, SHARP_ORDER, FLAT_ORDER, SHARP_POS, FLAT_POS, SHARP_STEP, FLAT_STEP, type Clef } from './notes.js';
import { STAFF_SPACING, BOTTOM, FONT_UNIT_PX, GLYPH_MID, posOf, yOf } from './staff2.js';
import { renderStaffLines } from './staff.js';
import { WHOLE_D, SHARP_D, FLAT_D } from './glyphs.js';

export interface SigItem {
  letter: string;
  centerX: number;
  centerY: number;
  radiusX: number;
  radiusY: number;
}

// notes: [{ noteIndex, x }] / key: 調号。戻り値の keySig は調号の各記号の位置
export const drawStaff = (
  svg: SVGSVGElement,
  width: number,
  clef: Clef,
  notes: readonly { noteIndex: number; x: number }[],
  key = 0,
): { group: SVGGElement; keySig: { items: SigItem[]; end: number } } => {
  svg.replaceChildren();
  svg.setAttribute('viewBox', `0 34 ${width} 176`);
  const group = createSvg('g', {}, svg);
  // 五線（BOTTOM が1番下の線なので、上端はそこから4間上げた位置）
  renderStaffLines(
    group,
    { lineSpacing: STAFF_SPACING, staffTop: BOTTOM - 4 * STAFF_SPACING, staffLeft: 6, staffWidth: width - 12 },
    { stroke: 'var(--line)', strokeWidth: 1.6 },
  );
  createSvg(
    'path',
    {
      d: CLEFS[clef].glyphPath,
      fill: 'var(--ink)',
      transform: `translate(10 ${BOTTOM}) scale(${FONT_UNIT_PX} ${-FONT_UNIT_PX})`,
    },
    group,
  );
  const keySig = drawKeySig(group, clef, key);
  for (const noteDef of notes) drawNote(group, posOf({ clef, noteIndex: noteDef.noteIndex }), noteDef.x);
  return { group, keySig };
};

const drawKeySig = (group: SVGGElement, clef: Clef, key: number): { items: SigItem[]; end: number } => {
  const items: SigItem[] = [];
  const clefDef = CLEFS[clef];
  if (!key) return { items, end: clefDef.sigX };
  const sharp = key > 0;
  const order = sharp ? SHARP_ORDER : FLAT_ORDER;
  const posList = sharp ? SHARP_POS : FLAT_POS;
  const stepX = sharp ? SHARP_STEP : FLAT_STEP;
  const glyphW = sharp ? 18 : 16;
  for (let i = 0; i < Math.abs(key); i++) {
    const y = yOf(posList[i] + clefDef.sigShift);
    const x = clefDef.sigX + i * stepX;
    createSvg(
      'path',
      {
        d: sharp ? SHARP_D : FLAT_D,
        fill: 'var(--ink)',
        transform: `translate(${x} ${y + GLYPH_MID * FONT_UNIT_PX}) scale(${FONT_UNIT_PX} ${-FONT_UNIT_PX})`,
      },
      group,
    );
    items.push({
      letter: order[i],
      centerX: x + 4 + glyphW / 2,
      centerY: sharp ? y : y - 11,
      radiusX: 13,
      radiusY: sharp ? 27 : 25,
    });
  }
  return { items, end: clefDef.sigX + Math.abs(key) * stepX + 6 };
};

const drawNote = (group: SVGGElement, position: number, x: number): void => {
  const ledger: number[] = [];
  for (let ledgerPos = -2; ledgerPos >= position; ledgerPos -= 2) ledger.push(ledgerPos); // 下の加線
  for (let ledgerPos = 10; ledgerPos <= position; ledgerPos += 2) ledger.push(ledgerPos); // 上の加線
  for (const ledgerPos of ledger) {
    const ledgerY = yOf(ledgerPos);
    createSvg(
      'line',
      { x1: x - 25, x2: x + 25, y1: ledgerY, y2: ledgerY, stroke: 'var(--line)', 'stroke-width': 2 },
      group,
    );
  }
  const y = yOf(position);
  createSvg(
    'path',
    {
      d: WHOLE_D,
      fill: 'var(--ink)',
      transform: `translate(${x - 257 * FONT_UNIT_PX} ${y + GLYPH_MID * FONT_UNIT_PX}) scale(${FONT_UNIT_PX} ${-FONT_UNIT_PX})`,
    },
    group,
  );
};

import { createSvg } from './svg.js';
import { CLEFS, MAX_KEY, SHARP_STEP } from './notes.js';
import { BOTTOM, posOf, yOf, type Question } from './staff2.js';
import { qName, qLabel, semiName } from './pitch.js';
import { drawStaff } from './staff-view.js';

export interface ReviewItem extends Question {
  chosen: number;
}

// 見直し用の音名（赤：正しい答え、灰色に斜線：選んだ答え）
const drawReviewLabels = (group: SVGGElement, x: number, labelY: number, question: Question, chosen: number): void => {
  const correctText = createSvg(
    'text',
    {
      x,
      y: labelY,
      'text-anchor': 'middle',
      fill: 'var(--red)',
      class: 'hand-text',
      'font-size': 20,
    },
    group,
  );
  correctText.textContent = qLabel(question);
  const chosenText = createSvg(
    'text',
    { x, y: labelY + 25, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 16 },
    group,
  );
  chosenText.textContent = semiName(chosen, question.key);
  const textHalfWidth = (chosenText as SVGTextElement).getComputedTextLength() / 2 + 4;
  createSvg(
    'line',
    {
      x1: x - textHalfWidth,
      x2: x + textHalfWidth,
      y1: labelY + 26,
      y2: labelY + 12,
      stroke: 'var(--red)',
      'stroke-width': 1.2,
      'stroke-linecap': 'round',
      opacity: 0.85,
    },
    group,
  );
};

// 結果画面の見直し譜面。調号ありはグリッド、なしは音部記号ごとに横並び。
export const renderReview = (container: HTMLElement, misses: readonly ReviewItem[], accOn: boolean): void => {
  const reviewLabel = document.createElement('p');
  reviewLabel.className = 'review-label';
  reviewLabel.textContent = 'まちがえた音（赤が正しい答え）';
  container.appendChild(reviewLabel);

  if (accOn) {
    const grid = document.createElement('div');
    grid.className = 'review-grid';
    container.appendChild(grid);
    const x = CLEFS.bass.sigX + MAX_KEY * SHARP_STEP + 40;
    const width = x + 44;
    const labelY = yOf(-2) + 42;
    for (const miss of misses) {
      const svg = createSvg('svg', { class: 'staff-svg', role: 'img' }, grid);
      svg.setAttribute(
        'aria-label',
        `${CLEFS[miss.clef].name}、正しくは${qName(miss)}、答えは${semiName(miss.chosen, miss.key)}`,
      );
      const { group } = drawStaff(svg, width, miss.clef, [{ noteIndex: miss.noteIndex, x }], miss.key);
      svg.setAttribute('viewBox', `0 34 ${width} ${labelY + 30 - 34}`);
      drawReviewLabels(group, x, labelY, miss, miss.chosen);
    }
  } else {
    for (const clef of ['treble', 'bass'] as const) {
      const list = misses.filter((miss) => miss.clef === clef);
      if (!list.length) continue;
      const gap = 62,
        startX = 122;
      const width = Math.max(360, startX + 6 + list.length * gap);
      const svg = createSvg('svg', { class: 'review staff-svg', role: 'img' }, container);
      svg.setAttribute('aria-label', `${CLEFS[clef].name}でまちがえた音：` + list.map(qName).join('、'));
      const { group } = drawStaff(
        svg,
        width,
        clef,
        list.map((miss, i) => ({ noteIndex: miss.noteIndex, x: startX + i * gap })),
      );
      const labelY = Math.max(BOTTOM, ...list.map((miss) => yOf(posOf(miss)))) + 42;
      svg.setAttribute('viewBox', `0 34 ${width} ${labelY + 30 - 34}`);
      list.forEach((miss, i) => drawReviewLabels(group, startX + i * gap, labelY, miss, miss.chosen));
    }
  }
};

import { createSVGElement, type SVGAttributes } from './lib/svg.js';
import { getElement } from './lib/dom.js';
import { WHOLE_D, SHARP_D, FLAT_D } from './lib/glyphs.js';
import {
  CLEFS, NOTES, WHITE_SEMI, BLACK_KEYS, MODES, KEY_SEMI,
  SHARP_ORDER, FLAT_ORDER, SHARP_POS, FLAT_POS, SHARP_STEP, FLAT_STEP, MAX_KEY,
  type Clef, type Mode,
} from './lib/notes2.js';
import { symbolOf } from './lib/accidentals.js';
import { pointsFor } from './lib/scoring.js';
import {
  STAFF_SPACING, BOTTOM, FONT_UNIT_PX, GLYPH_MID, ROUND, NOTE_X, STAFF_W,
  posOf, yOf, type Question,
} from './lib/staff2.js';
import {
  targetSemi, freqOf, fullName, qName, qLabel, semiName, fmtSec,
} from './lib/pitch.js';
import { makeQueue } from './lib/quiz2-logic.js';

// ---------- DOM ----------
const createSvg = <TTag extends keyof SVGElementTagNameMap>(
  tag: TTag,
  attrs: SVGAttributes = {},
  parent?: Element
): SVGElementTagNameMap[TTag] => {
  const element = createSVGElement(tag, attrs);
  if (parent) parent.appendChild(element);
  return element;
}

const staffElement = getElement<SVGSVGElement>('#staff');
const msgElement = getElement<HTMLElement>('#msg');
const keysElement = getElement<HTMLElement>('#keys');
const answersElement = getElement<HTMLOListElement>('#answers');
const resultElement = getElement<HTMLElement>('#result');
const timerElement = getElement<HTMLElement>('#timer');
const actionButton = getElement<HTMLButtonElement>('#action');
const soundButton = getElement<HTMLButtonElement>('#sound');
const hintElement = getElement<HTMLElement>('#hint');
const modeButtons = [...document.querySelectorAll<HTMLButtonElement>('.mode')];
const accButtons = [...document.querySelectorAll<HTMLButtonElement>('.acc-toggle')];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const show = (node: Element, on: boolean) => node.toggleAttribute('hidden', !on);

// ---------- store ----------
const store = {
  get(key: string): string | null {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key: string, value: string): void {
    try { localStorage.setItem(key, value); } catch { /* ignore */ }
  },
};

// ---------- 譜面 ----------
interface SigItem {
  letter: string;
  centerX: number;
  centerY: number;
  radiusX: number;
  radiusY: number;
}

// notes: [{ noteIndex, x }] / key: 調号。戻り値の keySig は調号の各記号の位置
const drawStaff = (
  svg: SVGSVGElement,
  width: number,
  clef: Clef,
  notes: readonly { noteIndex: number; x: number }[],
  key = 0
): { group: SVGGElement; keySig: { items: SigItem[]; end: number } } => {
  svg.replaceChildren();
  svg.setAttribute('viewBox', `0 34 ${width} 176`);
  const group = createSvg('g', {}, svg);
  for (let i = 0; i < 5; i++) {
    const y = BOTTOM - i * STAFF_SPACING;
    createSvg('line', { x1: 6, x2: width - 6, y1: y, y2: y, stroke: 'var(--line)', 'stroke-width': 1.6 }, group);
  }
  createSvg('path', { d: CLEFS[clef].glyphPath, fill: 'var(--ink)', transform: `translate(10 ${BOTTOM}) scale(${FONT_UNIT_PX} ${-FONT_UNIT_PX})` }, group);
  const keySig = drawKeySig(group, clef, key);
  for (const noteDef of notes) drawNote(group, posOf({ clef, noteIndex: noteDef.noteIndex }), noteDef.x);
  return { group, keySig };
}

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
    createSvg('path', { d: sharp ? SHARP_D : FLAT_D, fill: 'var(--ink)', transform: `translate(${x} ${y + GLYPH_MID * FONT_UNIT_PX}) scale(${FONT_UNIT_PX} ${-FONT_UNIT_PX})` }, group);
    items.push({ letter: order[i], centerX: x + 4 + glyphW / 2, centerY: sharp ? y : y - 11, radiusX: 13, radiusY: sharp ? 27 : 25 });
  }
  return { items, end: clefDef.sigX + Math.abs(key) * stepX + 6 };
}

const drawNote = (group: SVGGElement, position: number, x: number): void => {
  const ledger: number[] = [];
  for (let ledgerPos = -2; ledgerPos >= position; ledgerPos -= 2) ledger.push(ledgerPos);   // 下の加線
  for (let ledgerPos = 10; ledgerPos <= position; ledgerPos += 2) ledger.push(ledgerPos);   // 上の加線
  for (const ledgerPos of ledger) {
    const ledgerY = yOf(ledgerPos);
    createSvg('line', { x1: x - 25, x2: x + 25, y1: ledgerY, y2: ledgerY, stroke: 'var(--line)', 'stroke-width': 2 }, group);
  }
  const y = yOf(position);
  createSvg('path', { d: WHOLE_D, fill: 'var(--ink)', transform: `translate(${x - 257 * FONT_UNIT_PX} ${y + GLYPH_MID * FONT_UNIT_PX}) scale(${FONT_UNIT_PX} ${-FONT_UNIT_PX})` }, group);
}

// ---------- 赤ペン ----------
interface PenOptions {
  color?: string;
  width?: number;
  dur?: number;
  delay?: number;
}

const pen = (parent: Element, pathData: string, options: PenOptions = {}): SVGPathElement => {
  const path = createSvg('path', {
    d: pathData, fill: 'none', stroke: options.color || 'var(--red)', 'stroke-width': options.width || 3.2,
    'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, parent);
  if (!reduceMotion.matches && path.getTotalLength) {
    const pathLength = path.getTotalLength();
    path.style.strokeDasharray = String(pathLength);
    path.style.strokeDashoffset = String(pathLength);
    path.animate([{ strokeDashoffset: String(pathLength) }, { strokeDashoffset: '0' }],
      { duration: options.dur || 260, delay: options.delay || 0, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' });
  }
  return path;
}

// 手で描いたような、少しはみ出す丸
const handLoop = (centerX: number, centerY: number, radiusX: number, radiusY: number): string => {
  const segments = 56;
  const startAngle = -Math.PI * (0.55 + Math.random() * 0.15);
  const sweepAngle = Math.PI * 2 * 1.1;
  const phase1 = Math.random() * 6.28, phase2 = Math.random() * 6.28;
  const tiltAngle = (-11 + Math.random() * 6) * Math.PI / 180;
  const cosTilt = Math.cos(tiltAngle), sinTilt = Math.sin(tiltAngle);
  let pathData = '';
  for (let segmentIndex = 0; segmentIndex <= segments; segmentIndex++) {
    const progress = segmentIndex / segments, angle = startAngle + sweepAngle * progress;
    const radiusScale = 1 + 0.04 * Math.sin(2 * angle + phase1) + 0.025 * Math.sin(3 * angle + phase2) + Math.max(0, progress - 0.82) * 0.45;
    const offsetX = Math.cos(angle) * radiusX * radiusScale, offsetY = Math.sin(angle) * radiusY * radiusScale;
    pathData += (segmentIndex ? ' L' : 'M') + (centerX + offsetX * cosTilt - offsetY * sinTilt).toFixed(1) + ' ' + (centerY + offsetX * sinTilt + offsetY * cosTilt).toFixed(1);
  }
  return pathData;
}

const checkMark = (centerX: number, centerY: number, scale = 1): string => {
  return `M${centerX - 15 * scale} ${centerY - 1 * scale} Q${centerX - 9 * scale} ${centerY + 5 * scale} ${centerX - 4 * scale} ${centerY + 15 * scale} ` +
    `Q${centerX + 6 * scale} ${centerY - 8 * scale} ${centerX + 25 * scale} ${centerY - 27 * scale}`;
}

// ---------- 音 ----------
let soundOn = store.get('onpu-sound') !== 'off';
let actx: AudioContext | null = null;

const tone = (frequency: number, delay = 0): void => {
  if (!soundOn) return;
  try {
    actx = actx || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const startTime = actx.currentTime + delay + 0.01;
    const outputGain = actx.createGain();
    outputGain.gain.setValueAtTime(0.0001, startTime);
    outputGain.gain.exponentialRampToValueAtTime(0.3, startTime + 0.008);
    outputGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.5);
    const lowpassFilter = actx.createBiquadFilter();
    lowpassFilter.type = 'lowpass';
    lowpassFilter.frequency.setValueAtTime(Math.max(frequency * 7, 1200), startTime);
    lowpassFilter.frequency.exponentialRampToValueAtTime(Math.max(frequency * 1.6, 500), startTime + 0.9);
    for (const [multiple, waveType, gainValue] of [[1, 'triangle', 1], [2, 'sine', 0.32], [3, 'sine', 0.12], [4, 'sine', 0.05]] as const) {
      const oscillator = actx.createOscillator(), gainNode = actx.createGain();
      oscillator.type = waveType; oscillator.frequency.value = frequency * multiple; gainNode.gain.value = gainValue;
      oscillator.connect(gainNode).connect(lowpassFilter);
      oscillator.start(startTime); oscillator.stop(startTime + 1.6);
    }
    lowpassFilter.connect(outputGain).connect(actx.destination);
  } catch { /* ignore */ }
}

const renderSound = (): void => {
  soundButton.setAttribute('aria-pressed', String(soundOn));
  soundButton.textContent = soundOn ? '音：オン' : '音：オフ';
}
soundButton.addEventListener('click', () => {
  soundOn = !soundOn;
  store.set('onpu-sound', soundOn ? 'on' : 'off');
  renderSound();
});

// ---------- 鍵盤 ----------
const keyBySemi: Record<number, HTMLButtonElement> = {};
NOTES.forEach((noteDef, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'key';
  button.textContent = noteDef.name;
  button.setAttribute('aria-label', fullName(i));
  button.addEventListener('click', () => answer(WHITE_SEMI[i]));
  keysElement.appendChild(button);
  keyBySemi[WHITE_SEMI[i]] = button;
});
for (const blackKey of BLACK_KEYS) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'black';
  button.style.left = `calc(100% * ${blackKey.after} / 8)`;
  button.addEventListener('click', () => answer(blackKey.semi));
  keysElement.appendChild(button);
  keyBySemi[blackKey.semi] = button;
}

// 黒鍵：♯と♭モードのときだけ答えに使う。名前は調号に合わせて♯か♭で表示
const setBlackKeys = (enabled: boolean, key: number): void => {
  for (const blackKey of BLACK_KEYS) {
    const button = keyBySemi[blackKey.semi];
    button.disabled = !enabled;
    button.tabIndex = enabled ? 0 : -1;
    button.toggleAttribute('aria-hidden', !enabled);
    button.replaceChildren();
    if (!enabled) { button.removeAttribute('aria-label'); continue; }
    const [base, sym] = key < 0 ? blackKey.flat : blackKey.sharp;
    const baseSpan = document.createElement('span');
    baseSpan.textContent = base;
    const symSpan = document.createElement('span');
    symSpan.className = 'sym';
    symSpan.textContent = sym;
    button.append(baseSpan, symSpan);
    button.setAttribute('aria-label', base + sym);
  }
}

// ---------- 進行 ----------
let mode: Mode = MODES.includes(store.get('onpu-mode') as Mode) ? (store.get('onpu-mode') as Mode) : 'treble';
let sharpOn = store.get('onpu-sharp') === 'on';
let flatOn = store.get('onpu-flat') === 'on';
if (store.get('onpu-mode') === 'acc') {   // 前の版の「♯と♭」タブ → まぜる＋♯♭両方
  mode = 'mix'; sharpOn = flatOn = true;
  store.set('onpu-mode', mode); store.set('onpu-sharp', 'on'); store.set('onpu-flat', 'on');
}
const accOn = () => sharpOn || flatOn;

type State = 'ready' | 'question' | 'feedback' | 'result';
let state: State = 'ready';
let queue: readonly Question[] = [];
let questionIdx = 0;
interface Result extends Question {
  chosen: number;
  isCorrect: boolean;
  elapsedMs: number;
  points: number;
}
let results: Result[] = [];
let questionStartTime = 0;
let totalMs = 0;
let tickId: ReturnType<typeof setInterval> | undefined;
let advanceId: ReturnType<typeof setTimeout> | undefined;
let sigItems: readonly SigItem[] = [];

const renderModes = (): void => {
  for (const button of modeButtons) button.setAttribute('aria-checked', String(button.dataset.mode === mode));
  for (const button of accButtons) button.setAttribute('aria-pressed', String(button.dataset.acc === 'sharp' ? sharpOn : flatOn));
  hintElement.textContent = accOn()
    ? '白鍵 A S D F G H J K・黒鍵 W E T Y U で回答、Enter でスタート'
    : 'A S D F G H J K で回答、Enter でスタート';
}
for (const button of modeButtons) {
  button.addEventListener('click', () => {
    mode = button.dataset.mode as Mode;
    store.set('onpu-mode', mode);
    renderModes();
    showReady();
  });
}
for (const button of accButtons) {
  button.addEventListener('click', () => {
    if (button.dataset.acc === 'sharp') sharpOn = !sharpOn;
    else flatOn = !flatOn;
    store.set('onpu-sharp', sharpOn ? 'on' : 'off');
    store.set('onpu-flat', flatOn ? 'on' : 'off');
    renderModes();
    showReady();
  });
}

const renderAnswers = (): void => {
  answersElement.replaceChildren();
  for (let i = 0; i < ROUND; i++) {
    const listItem = document.createElement('li');
    listItem.setAttribute('aria-label', `第${i + 1}問`);
    createSvg('svg', { viewBox: '0 0 30 30', 'aria-hidden': 'true' }, listItem);
    answersElement.appendChild(listItem);
  }
}

const renderTimer = (): void => {
  const elapsedMs = totalMs + (state === 'question' ? performance.now() - questionStartTime : 0);
  timerElement.textContent = fmtSec(elapsedMs);
}
const stopTick = (): void => { clearInterval(tickId); tickId = undefined; };

const showReady = (): void => {
  clearTimeout(advanceId);
  stopTick();
  state = 'ready';
  queue = makeQueue(mode, { sharpOn, flatOn });
  questionIdx = 0;
  results = [];
  totalMs = 0;
  renderAnswers();
  renderTimer();
  show(resultElement, false);
  show(keysElement, false);
  show(staffElement, true);
  show(msgElement, true);
  show(actionButton, true);
  actionButton.textContent = 'スタート';
  drawStaff(staffElement, STAFF_W, queue[0].clef, [], queue[0].key);
  staffElement.setAttribute('aria-label', '五線譜');
  msgElement.textContent = accOn()
    ? '記号の横の♯・♭（調号）がつく音に注意。黒い鍵盤も使います'
    : '全10問。1問100点で、速く答えるほど点が高くなります';
}

const start = (): void => {
  show(actionButton, false);
  show(keysElement, true);
  show(resultElement, false);
  show(staffElement, true);
  show(msgElement, true);
  showQuestion();
  stopTick();
  tickId = setInterval(renderTimer, 100);
}

const showQuestion = (): void => {
  for (const button of Object.values(keyBySemi)) {
    button.classList.remove('picked-wrong', 'is-answer', 'down');
    button.querySelector('.ring')?.remove();
  }
  [...answersElement.children].forEach((listItem, i) => listItem.classList.toggle('now', i === questionIdx));
  const question = queue[questionIdx];
  setBlackKeys(accOn(), question.key);
  sigItems = drawStaff(staffElement, STAFF_W, question.clef, [{ noteIndex: question.noteIndex, x: NOTE_X }], question.key).keySig.items;
  const keyDesc = question.key ? `、調号は${symbolOf(question.key)}が${Math.abs(question.key)}つ` : '';
  staffElement.setAttribute('aria-label', `第${questionIdx + 1}問、${CLEFS[question.clef].name}${keyDesc}の音符`);
  msgElement.textContent = 'この音は？';
  state = 'question';
  questionStartTime = performance.now();
}

const setMsg = (lead: string, name: string, extra: string): void => {
  msgElement.replaceChildren(document.createTextNode(lead));
  if (name) {
    const span = document.createElement('span');
    span.className = 'name';
    span.textContent = name;
    msgElement.appendChild(span);
  }
  if (extra) {
    const span = document.createElement('span');
    span.className = 'pts';
    span.textContent = extra;
    msgElement.appendChild(span);
  }
}

const answer = (semi: number): void => {
  if (state !== 'question') return;
  if (!accOn() && !WHITE_SEMI.includes(semi)) return;
  const elapsedMs = performance.now() - questionStartTime;
  totalMs += elapsedMs;
  state = 'feedback';
  renderTimer();

  const question = queue[questionIdx];
  const target = targetSemi(question);
  const isCorrect = semi === target;
  const points = pointsFor(isCorrect, elapsedMs / 1000);
  results.push({ ...question, chosen: semi, isCorrect, elapsedMs, points });

  const button = keyBySemi[semi];
  button.classList.add('down');
  setTimeout(() => button.classList.remove('down'), 140);
  tone(freqOf(question.clef, semi));

  const group = staffElement.querySelector('g')!;
  const y = yOf(posOf(question));
  const box = answersElement.children[questionIdx].querySelector('svg')!;

  if (isCorrect) {
    pen(group, handLoop(NOTE_X, y, 31, 23));
    pen(box, handLoop(15, 15, 9.5, 9.5), { width: 2.2 });
    setMsg('正解', qName(question), `${fmtSec(elapsedMs)}　${points}点`);
    advanceId = setTimeout(next, 850);
    return;
  }

  pen(group, checkMark(NOTE_X, y));
  const text = createSvg('text', {
    x: NOTE_X + 44, y: y + 9, fill: 'var(--red)',
    'font-family': 'Klee One, Hiragino Maru Gothic ProN, sans-serif', 'font-weight': 600, 'font-size': 26,
  }, group);
  text.textContent = qLabel(question);
  if (!reduceMotion.matches) text.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 200, fill: 'backwards' });
  pen(box, checkMark(15, 16, 0.5), { width: 2.2 });

  // この音にかかっている調号の記号に赤丸
  if (question.accidental) {
    const sigItem = sigItems.find((item) => item.letter === NOTES[question.noteIndex].letter);
    if (sigItem) pen(group, handLoop(sigItem.centerX, sigItem.centerY, sigItem.radiusX, sigItem.radiusY), { width: 2.6, delay: 250 });
  }

  button.classList.add('picked-wrong');
  const right = keyBySemi[target];
  right.classList.add('is-answer');
  const black = right.classList.contains('black');
  const ring = createSvg('svg', { class: 'ring', viewBox: black ? '0 0 40 48' : '0 0 56 44', 'aria-hidden': 'true' }, right);
  pen(ring, black ? handLoop(20, 26, 15, 21) : handLoop(28, 27, 21, 15),
    { width: 2.6, delay: 180, color: black ? '#FF6B72' : undefined });
  tone(freqOf(question.clef, target), 0.45);

  const base = WHITE_SEMI[question.noteIndex];
  let lead = '正しくは';
  let extra = '';
  if (question.accidental) extra = `調号の${symbolOf(question.accidental)}がつく音`;
  if (question.accidental && semi === base) lead = 'おしい。正しくは';
  else if (!question.accidental && question.key && Math.abs(semi - base) === 1) { lead = 'おしい。正しくは'; extra = '調号はつかない音'; }
  else if ((semi === 0 && target === 12) || (semi === 12 && target === 0)) lead = 'おしい。正しくは';
  setMsg(lead, qName(question), extra);
  advanceId = setTimeout(next, question.key ? 2300 : 1900);
}

const next = (): void => {
  questionIdx++;
  if (questionIdx >= ROUND) showResult();
  else showQuestion();
}

// 見直し用の音名（赤：正しい答え、灰色に斜線：選んだ答え）
const drawReviewLabels = (group: SVGGElement, x: number, labelY: number, question: Question, chosen: number): void => {
  const correctText = createSvg('text', {
    x, y: labelY, 'text-anchor': 'middle', fill: 'var(--red)',
    'font-family': 'Klee One, Hiragino Maru Gothic ProN, sans-serif', 'font-weight': 600, 'font-size': 20
  }, group);
  correctText.textContent = qLabel(question);
  const chosenText = createSvg('text', { x, y: labelY + 25, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 16 }, group);
  chosenText.textContent = semiName(chosen, question.key);
  const textHalfWidth = (chosenText as SVGTextElement).getComputedTextLength() / 2 + 4;
  createSvg('line', { x1: x - textHalfWidth, x2: x + textHalfWidth, y1: labelY + 26, y2: labelY + 12, stroke: 'var(--red)', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: .85 }, group);
}

const showResult = (): void => {
  state = 'result';
  stopTick();
  renderTimer();
  [...answersElement.children].forEach((listItem) => listItem.classList.remove('now'));
  const correct = results.filter((result) => result.isCorrect).length;
  const score = results.reduce((sum, result) => sum + result.points, 0);
  const misses = results.filter((result) => !result.isCorrect);

  // 自己ベストは「記号 × 調号の組み合わせ」ごと
  const bestKey = `onpu-best-${mode}${sharpOn ? '-sharp' : ''}${flatOn ? '-flat' : ''}`;
  const prevRaw = store.get(bestKey);
  const prev = prevRaw === null ? null : Number(prevRaw);
  const isNewBest = prev === null || score > prev;
  if (isNewBest) store.set(bestKey, String(score));

  show(keysElement, false);
  show(staffElement, false);
  show(msgElement, false);
  show(resultElement, true);
  show(actionButton, true);
  actionButton.textContent = 'もう一度';
  resultElement.replaceChildren();

  const addParagraph = (cls: string, text: string): HTMLParagraphElement => {
    const paragraph = document.createElement('p');
    paragraph.className = cls;
    paragraph.textContent = text;
    resultElement.appendChild(paragraph);
    return paragraph;
  };
  const scoreElement = addParagraph('score', String(score));
  const unit = document.createElement('small');
  unit.textContent = '点';
  scoreElement.appendChild(unit);
  addParagraph('sub', `${ROUND}問中 ${correct}問正解、合計 ${fmtSec(totalMs)}`);
  if (prev !== null) {
    if (isNewBest) addParagraph('best new', `自己ベスト更新（これまで ${prev}点）`);
    else addParagraph('best', `自己ベスト ${prev}点`);
  }

  if (misses.length) {
    addParagraph('review-label', 'まちがえた音（赤が正しい答え）');
    if (accOn()) {
      const grid = document.createElement('div');
      grid.className = 'review-grid';
      resultElement.appendChild(grid);
      const x = CLEFS.bass.sigX + MAX_KEY * SHARP_STEP + 40;
      const width = x + 44;
      const labelY = yOf(-2) + 42;
      for (const miss of misses) {
        const svg = createSvg('svg', { role: 'img' }, grid);
        svg.setAttribute('aria-label', `${CLEFS[miss.clef].name}、正しくは${qName(miss)}、答えは${semiName(miss.chosen, miss.key)}`);
        const { group } = drawStaff(svg, width, miss.clef, [{ noteIndex: miss.noteIndex, x }], miss.key);
        svg.setAttribute('viewBox', `0 34 ${width} ${labelY + 30 - 34}`);
        drawReviewLabels(group, x, labelY, miss, miss.chosen);
      }
    } else {
      for (const clef of ['treble', 'bass'] as const) {
        const list = misses.filter((miss) => miss.clef === clef);
        if (!list.length) continue;
        const gap = 62, startX = 122;
        const width = Math.max(360, startX + 6 + list.length * gap);
        const svg = createSvg('svg', { class: 'review', role: 'img' }, resultElement);
        svg.setAttribute('aria-label', `${CLEFS[clef].name}でまちがえた音：` + list.map(qName).join('、'));
        const { group } = drawStaff(svg, width, clef, list.map((miss, i) => ({ noteIndex: miss.noteIndex, x: startX + i * gap })));
        const labelY = Math.max(BOTTOM, ...list.map((miss) => yOf(posOf(miss)))) + 42;
        svg.setAttribute('viewBox', `0 34 ${width} ${labelY + 30 - 34}`);
        list.forEach((miss, i) => drawReviewLabels(group, startX + i * gap, labelY, miss, miss.chosen));
      }
    }
  }
  actionButton.focus({ preventScroll: true });
}

actionButton.addEventListener('click', () => {
  if (state === 'result') showReady();
  if (state === 'ready') start();
});

document.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
  if (state === 'question') {
    let semi = KEY_SEMI[event.key.toLowerCase()];
    if (semi === undefined && /^[1-8]$/.test(event.key)) semi = WHITE_SEMI[Number(event.key) - 1];
    if (semi !== undefined) { event.preventDefault(); answer(semi); }
    return;
  }
  if ((state === 'ready' || state === 'result') && (event.key === 'Enter' || event.key === ' ')) {
    const activeElement = document.activeElement;
    // ボタンにフォーカスがあるときはそのボタンに任せる（ただし選択中のモードのタブならスタート）
    if (activeElement && activeElement.tagName === 'BUTTON' && !(activeElement.classList.contains('mode') && (activeElement as HTMLButtonElement).dataset.mode === mode)) return;
    event.preventDefault();
    actionButton.click();
  }
});

renderSound();
renderModes();
setBlackKeys(false, 0);
showReady();

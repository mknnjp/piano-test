import { ROUND } from './staff2.js';
import { MAX_KEY } from './notes.js';
import { accidentalOf } from './accidentals.js';
import type { Question } from './staff2.js';
import type { Mode } from './notes.js';

export type Rng = () => number;

export const rand = (max: number, rng: Rng = Math.random): number => {
  return Math.floor(rng() * max);
};

export const pick = <Item>(array: readonly Item[], rng: Rng = Math.random): Item => {
  return array[rand(array.length, rng)];
};

export const shuffle = <Item>(array: Item[], rng: Rng = Math.random): Item[] => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = rand(i + 1, rng);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

export const halfAndHalf = (rng: Rng = Math.random): readonly ('treble' | 'bass')[] => {
  return shuffle(
    Array.from({ length: ROUND }, (_, i) => (i < ROUND / 2 ? 'treble' : 'bass')),
    rng
  );
};

export const sameQ = (first: Question, second: Question): boolean => {
  return first.clef === second.clef && first.noteIndex === second.noteIndex && first.key === second.key;
};

export interface AccOptions {
  sharpOn: boolean;
  flatOn: boolean;
}

// ---------- 出題 ----------
// 調号ありの1問：オンになっている♯・♭から1つ選び（両方オンならどちらか）、数は1〜4個。
// 6割は調号がつく音、4割はつかない音を出す（「この音にはつかない」も見分ける練習）
export const accQuestion = (clef: 'treble' | 'bass', options: AccOptions, rng: Rng = Math.random): Question => {
  const signs = [options.sharpOn && 1, options.flatOn && -1].filter(Boolean) as number[];
  const key = (1 + rand(MAX_KEY, rng)) * pick(signs, rng);
  // 高いド♯は鍵盤の外になるので出さない
  const candidates = [0, 1, 2, 3, 4, 5, 6, 7].filter((noteIndex) => !(noteIndex === 7 && accidentalOf(key, noteIndex) > 0));
  const marked = candidates.filter((noteIndex) => accidentalOf(key, noteIndex) !== 0);
  const plain = candidates.filter((noteIndex) => accidentalOf(key, noteIndex) === 0);
  const noteIndex = pick(rng() < 0.6 && marked.length ? marked : plain, rng);
  return { clef, noteIndex, key, accidental: accidentalOf(key, noteIndex) };
};

// 記号：ト音・ヘ音はその記号だけ、まぜるはト音5問・ヘ音5問
// 調号なし：ト音・ヘ音は8音を必ず1回ずつ＋ランダム2問、まぜるは音をランダム
// 調号あり：音と調号は上の accQuestion
// どれも、まったく同じ問題が続かないように並べる
export const makeQueue = (
  mode: Mode,
  options: AccOptions,
  rng: Rng = Math.random
): readonly Question[] => {
  const accOn = options.sharpOn || options.flatOn;
  let items: readonly Question[] = [];
  for (let tries = 0; tries < 200; tries++) {
    if (accOn) {
      const clefs = mode === 'mix' ? halfAndHalf(rng) : Array<('treble' | 'bass')>(ROUND).fill(mode);
      items = clefs.map((clef) => accQuestion(clef, options, rng));
    } else if (mode === 'mix') {
      items = halfAndHalf(rng).map((clef) => ({ clef, noteIndex: rand(8, rng), key: 0, accidental: 0 }));
    } else {
      const noteBag = [0, 1, 2, 3, 4, 5, 6, 7];
      while (noteBag.length < ROUND) noteBag.push(rand(8, rng));
      items = shuffle(noteBag, rng).map((noteIndex) => ({ clef: mode, noteIndex, key: 0, accidental: 0 }));
    }
    if (items.every((question, i) => i === 0 || !sameQ(question, items[i - 1]))) break;
  }
  return items;
};

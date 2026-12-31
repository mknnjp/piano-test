import { describe, it, expect } from 'vitest';
import { bestScoreKey, parseBestScore, type BestKeyOptions } from '../src/lib/storage.js';
import type { Mode } from '../src/lib/notes.js';

interface BestScoreKeyCase {
  description: string;
  condition: {
    mode: Mode;
    options: BestKeyOptions;
  };
  expected: string;
}

const bestScoreKeyCases: readonly BestScoreKeyCase[] = [
  {
    description: '調号なしはモード名だけ',
    condition: { mode: 'treble', options: { sharpOn: false, flatOn: false } },
    expected: 'onpu-best-treble',
  },
  {
    description: 'sharp フラグで -sharp',
    condition: { mode: 'mix', options: { sharpOn: true, flatOn: false } },
    expected: 'onpu-best-mix-sharp',
  },
  {
    description: 'flat フラグで -flat',
    condition: { mode: 'bass', options: { sharpOn: false, flatOn: true } },
    expected: 'onpu-best-bass-flat',
  },
  {
    description: '両方オンなら -sharp-flat',
    condition: { mode: 'mix', options: { sharpOn: true, flatOn: true } },
    expected: 'onpu-best-mix-sharp-flat',
  },
];

describe('bestScoreKey', () => {
  it.each(bestScoreKeyCases)('$description', ({ condition, expected }) => {
    expect(bestScoreKey(condition.mode, condition.options)).toBe(expected);
  });
});

interface ParseBestScoreCase {
  description: string;
  condition: string | null;
  expected: number | null;
}

const parseBestScoreCases: readonly ParseBestScoreCase[] = [
  { description: 'null は null', condition: null, expected: null },
  { description: '数値文字列 820 をパースする', condition: '820', expected: 820 },
  { description: '数値文字列 0 をパースする', condition: '0', expected: 0 },
  { description: '壊れた保存値 abc は null 扱い', condition: 'abc', expected: null },
  { description: '壊れた保存値 12abc は null 扱い', condition: '12abc', expected: null },
  { description: '空文字は現行 Number 仕様どおり 0', condition: '', expected: 0 },
];

describe('parseBestScore', () => {
  it.each(parseBestScoreCases)('$description', ({ condition, expected }) => {
    expect(parseBestScore(condition)).toBe(expected);
  });
});

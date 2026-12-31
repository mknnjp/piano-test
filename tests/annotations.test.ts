import { describe, it, expect } from 'vitest';
import { checkMark, handLoop } from '../src/lib/annotations.js';

interface CheckMarkCase {
  description: string;
  condition: {
    centerX: number;
    centerY: number;
    scale: number;
  };
  expected: string;
}

const checkMarkCases: readonly CheckMarkCase[] = [
  {
    description: '基準位置・拡大率1のパスを返す',
    condition: { centerX: 0, centerY: 0, scale: 1 },
    expected: 'M-15 -1 Q-9 5 -4 15 Q6 -8 25 -27',
  },
  {
    description: '中心と拡大率に応じて座標を拡縮する',
    condition: { centerX: 10, centerY: 20, scale: 0.5 },
    expected: 'M2.5 19.5 Q5.5 22.5 8 27.5 Q13 16 22.5 6.5',
  },
];

describe('checkMark', () => {
  it.each(checkMarkCases)('$description', ({ condition, expected }) => {
    expect(checkMark(condition.centerX, condition.centerY, condition.scale)).toBe(expected);
  });
});

interface HandLoopCase {
  description: string;
  condition: {
    centerX: number;
    centerY: number;
    radiusX: number;
    radiusY: number;
  };
  expected: {
    startsWith: string;
    contains: string;
  };
}

const handLoopCases: readonly HandLoopCase[] = [
  {
    description: 'M で始まり L を含むパスを返す（乱数のため完全一致はしない）',
    condition: { centerX: 10, centerY: 10, radiusX: 5, radiusY: 5 },
    expected: { startsWith: 'M', contains: ' L' },
  },
  {
    description: '別の中心・半径でも M で始まり L を含むパスを返す',
    condition: { centerX: 40, centerY: 30, radiusX: 12, radiusY: 8 },
    expected: { startsWith: 'M', contains: ' L' },
  },
];

describe('handLoop', () => {
  it.each(handLoopCases)('$description', ({ condition, expected }) => {
    const path = handLoop(condition.centerX, condition.centerY, condition.radiusX, condition.radiusY);
    expect(path.startsWith(expected.startsWith)).toBe(true);
    expect(path).toContain(expected.contains);
  });
});

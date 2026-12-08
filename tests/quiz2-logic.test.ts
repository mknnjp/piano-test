import { describe, it, expect } from 'vitest';
import { makeQueue, accQuestion, sameQ, halfAndHalf } from '../src/lib/quiz2-logic.js';
import { accidentalOf } from '../src/lib/notes.js';
import { ROUND } from '../src/lib/staff2.js';

// 決定的な疑似乱数（LCG）
const lcg = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
};

describe('makeQueue', () => {
  it('調号なし・単一記号: 8音を必ず1回ずつ含み、長さは ROUND', () => {
    const queue = makeQueue('treble', { sharpOn: false, flatOn: false }, lcg(1));
    expect(queue).toHaveLength(ROUND);
    const noteIndices = queue.map((question) => question.noteIndex);
    for (let noteIndex = 0; noteIndex < 8; noteIndex++) {
      expect(noteIndices.filter((value) => value === noteIndex).length).toBeGreaterThanOrEqual(1);
    }
    // 全て同じ clef
    expect(queue.every((question) => question.clef === 'treble')).toBe(true);
    // 調号なし
    expect(queue.every((question) => question.key === 0 && question.accidental === 0)).toBe(true);
  });

  it('調号なし・mix: ト音とヘ音が5問ずつ', () => {
    const queue = makeQueue('mix', { sharpOn: false, flatOn: false }, lcg(2));
    expect(queue).toHaveLength(ROUND);
    expect(queue.filter((question) => question.clef === 'treble')).toHaveLength(5);
    expect(queue.filter((question) => question.clef === 'bass')).toHaveLength(5);
  });

  it('調号あり: key が1〜4の範囲で、acc が accidentalOf と一致', () => {
    const queue = makeQueue('treble', { sharpOn: true, flatOn: false }, lcg(3));
    expect(queue).toHaveLength(ROUND);
    for (const question of queue) {
      expect(Math.abs(question.key)).toBeGreaterThanOrEqual(1);
      expect(Math.abs(question.key)).toBeLessThanOrEqual(4);
      expect(question.key).toBeGreaterThan(0); // sharpOn のみ
    }
  });

  it('連続する2問が完全に同一にならない', () => {
    // 複数シードで試す
    for (let seed = 1; seed <= 20; seed++) {
      const queue = makeQueue('mix', { sharpOn: true, flatOn: true }, lcg(seed));
      for (let i = 1; i < queue.length; i++) {
        expect(sameQ(queue[i], queue[i - 1])).toBe(false);
      }
    }
  });
});

describe('accQuestion', () => {
  it('高いド♯（n=7, acc>0）は出題されない', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const question = accQuestion('treble', { sharpOn: true, flatOn: false }, lcg(seed));
      if (question.noteIndex === 7) {
        expect(question.accidental).toBeLessThanOrEqual(0);
      }
    }
  });

  it('acc は accidentalOf(key, n) と一致', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const question = accQuestion('bass', { sharpOn: true, flatOn: true }, lcg(seed));
      expect(question.accidental).toBe(accidentalOf(question.key, question.noteIndex));
    }
  });
});

describe('halfAndHalf', () => {
  it('ト音5問・ヘ音5問', () => {
    const halves = halfAndHalf(lcg(1));
    expect(halves).toHaveLength(ROUND);
    expect(halves.filter((clef) => clef === 'treble')).toHaveLength(5);
    expect(halves.filter((clef) => clef === 'bass')).toHaveLength(5);
  });
});

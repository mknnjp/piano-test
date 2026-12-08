import { describe, it, expect } from 'vitest';
import { accidentalOf, symbolOf } from '../src/lib/notes.js';

describe('accidentalOf', () => {
  it('key=0 は常に0', () => {
    expect(accidentalOf(0, 0)).toBe(0);
    expect(accidentalOf(0, 3)).toBe(0);
  });

  it('♯ key>0: SHARP_ORDER の最初の key 個に該当する字母なら1', () => {
    // key=1 → F のみ ♯
    expect(accidentalOf(1, 3)).toBe(1);   // ファ (F)
    expect(accidentalOf(1, 0)).toBe(0);   // ド (C)
    // key=2 → F, C
    expect(accidentalOf(2, 0)).toBe(1);   // ド (C)
    expect(accidentalOf(2, 3)).toBe(1);   // ファ (F)
    expect(accidentalOf(2, 4)).toBe(0);   // ソ (G)
  });

  it('♭ key<0: FLAT_ORDER の最初の |key| 個に該当する字母なら-1', () => {
    // key=-1 → B のみ ♭
    expect(accidentalOf(-1, 6)).toBe(-1);  // シ (B)
    expect(accidentalOf(-1, 0)).toBe(0);   // ド (C)
    // key=-2 → B, E
    expect(accidentalOf(-2, 2)).toBe(-1);  // ミ (E)
    expect(accidentalOf(-2, 6)).toBe(-1);  // シ (B)
    expect(accidentalOf(-2, 5)).toBe(0);   // ラ (A)
  });
});

describe('symbolOf', () => {
  it('正は♯、負は♭、0は空文字', () => {
    expect(symbolOf(1)).toBe('♯');
    expect(symbolOf(-1)).toBe('♭');
    expect(symbolOf(0)).toBe('');
  });
});

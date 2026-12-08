import { describe, it, expect } from 'vitest';
import { NOTE_POOL, STAFF_CONFIG, staffData, NOTES, staffPosition } from '../src/lib/notes.js';

const LETTER_NAMES: Record<string, string> = Object.fromEntries(
  NOTES.map((note) => [note.letter, note.name])
);

describe('NOTE_POOL と STAFF_CONFIG の整合性', () => {
  it('NOTE_POOL の全 spelled が treble の positionMap に存在する', () => {
    NOTE_POOL.forEach((note) => {
      expect(STAFF_CONFIG.treble.positionMap).toHaveProperty(note.spelled);
    });
  });

  it('NOTE_POOL の全 spelled が bass の positionMap に存在する', () => {
    NOTE_POOL.forEach((note) => {
      expect(STAFF_CONFIG.bass.positionMap).toHaveProperty(note.spelled);
    });
  });

  it('NOTE_POOL の spelled は一意である', () => {
    const spelled = NOTE_POOL.map((note) => note.spelled);
    expect(new Set(spelled).size).toBe(spelled.length);
  });

  it('NOTE_POOL の label は一意である', () => {
    const labels = NOTE_POOL.map((note) => note.label);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('accidental は空文字・♭・♮ のいずれかである', () => {
    NOTE_POOL.forEach((note) => {
      expect(['', '♭', '♮']).toContain(note.accidental);
    });
  });
});

describe('positionMap の値', () => {
  it('treble: 下線からの位置（C5=5, F4=1）', () => {
    expect(STAFF_CONFIG.treble.positionMap).toEqual({
      C: 5,
      'D♭': 6,
      'E♭': 7,
      'E♮': 7,
      F: 1,
      'G♭': 2,
      'G♮': 2,
      'A♭': 3,
      'B♭': 4
    });
  });

  it('bass: 下線からの位置（C3=3, B♭3=9）', () => {
    expect(STAFF_CONFIG.bass.positionMap).toEqual({
      C: 3,
      'D♭': 4,
      'E♭': 5,
      'E♮': 5,
      F: 6,
      'G♭': 7,
      'G♮': 7,
      'A♭': 8,
      'B♭': 9
    });
  });
});

describe('positionMap と staffData・NOTES の整合性', () => {
  // positionMap は下線を0として上へ数え、staffData の step は上線を0として下へ数える（合計8）
  it('positionMap の各音は staffData の同じ音を指す', () => {
    (['treble', 'bass'] as const).forEach((clef) => {
      const entry = staffData.find((item) => item.id === `${clef}-staff`)!;
      NOTE_POOL.forEach((note) => {
        const position = STAFF_CONFIG[clef].positionMap[note.spelled];
        const staffNote = entry.notes.find((item) => item.step === 8 - position);
        // staffData にない音域（ト音の高いD・E、ヘ音のB♭）は指さない
        if (staffNote) {
          expect(staffNote.name).toBe(LETTER_NAMES[note.spelled.charAt(0)]);
        }
      });
    });
  });

  it('NOTES の step は staffPosition で求めた位置と一致する', () => {
    NOTES.forEach((note) => {
      const octave = note.step === 5 ? 5 : 4;
      expect(note.step).toBe(staffPosition('treble', note.letter, octave));
    });
  });

  it('NOTES は C4〜C5 を1音階ずつカバーする', () => {
    expect(NOTES.map((note) => [note.letter, note.step])).toEqual([
      ['C', -2],
      ['D', -1],
      ['E', 0],
      ['F', 1],
      ['G', 2],
      ['A', 3],
      ['B', 4],
      ['C', 5]
    ]);
  });
});

describe('staffPosition', () => {
  it('ト音記号の下線は E4、ヘ音記号の下線は G2', () => {
    expect(staffPosition('treble', 'E', 4)).toBe(0);
    expect(staffPosition('treble', 'C', 4)).toBe(-2);
    expect(staffPosition('bass', 'G', 2)).toBe(0);
    expect(staffPosition('bass', 'C', 3)).toBe(3);
  });
});

describe('staffData の整合性', () => {
  it('treble と bass の2件が定義されている', () => {
    expect(staffData.map((entry) => entry.id)).toEqual(['treble-staff', 'bass-staff']);
  });

  it('treble の音符は上から F5〜E4', () => {
    expect(staffData[0].notes.map((note) => [note.step, note.name, note.label])).toEqual([
      [0, 'ファ', 'F5'],
      [1, 'ミ', 'E5'],
      [2, 'レ', 'D5'],
      [3, 'ド', 'C5'],
      [4, 'シ', 'B4'],
      [5, 'ラ', 'A4'],
      [6, 'ソ', 'G4'],
      [7, 'ファ', 'F4'],
      [8, 'ミ', 'E4']
    ]);
  });

  it('bass の音符は上から A3〜G2', () => {
    expect(staffData[1].notes.map((note) => [note.step, note.name, note.label])).toEqual([
      [0, 'ラ', 'A3'],
      [1, 'ソ', 'G3'],
      [2, 'ファ', 'F3'],
      [3, 'ミ', 'E3'],
      [4, 'レ', 'D3'],
      [5, 'ド', 'C3'],
      [6, 'シ', 'B2'],
      [7, 'ラ', 'A2'],
      [8, 'ソ', 'G2']
    ]);
  });

  it('記号名は CLEFS 由来の共有値を使う', () => {
    expect(staffData.map((entry) => entry.name)).toEqual(['ト音記号', 'ヘ音記号']);
    expect(STAFF_CONFIG.treble.name).toBe('ト音記号');
    expect(STAFF_CONFIG.bass.name).toBe('ヘ音記号');
  });

  it('各 notes の step は 0 から 8 の範囲で一意である', () => {
    staffData.forEach((entry) => {
      const steps = entry.notes.map((note) => note.step);
      expect(new Set(steps).size).toBe(steps.length);
      steps.forEach((step) => {
        expect(step).toBeGreaterThanOrEqual(0);
        expect(step).toBeLessThanOrEqual(8);
      });
    });
  });
});

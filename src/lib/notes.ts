import { G_CLEF, F_CLEF } from './glyphs.js';

export type Accidental = '' | '♭' | '♮';

export interface NotePoolEntry {
  spelled: string;
  label: string;
  accidental: Accidental;
}

export type Clef = 'treble' | 'bass';

export interface StaffConfigEntry {
  name: string;
  clef: string;
  positionMap: Record<string, number>;
}

export interface StaffNote {
  step: number;
  name: string;
  label: string;
}

export interface StaffDataEntry {
  id: string;
  listId: string;
  name: string;
  clefSymbol: string;
  notes: readonly StaffNote[];
}

export const NOTE_POOL: readonly NotePoolEntry[] = [
  { spelled: 'C', label: 'ド / C', accidental: '' },
  { spelled: 'D♭', label: 'レ♭ / D♭', accidental: '♭' },
  { spelled: 'E♭', label: 'ミ♭ / E♭', accidental: '♭' },
  { spelled: 'E♮', label: 'ミ♮ / E♮', accidental: '♮' },
  { spelled: 'F', label: 'ファ / F', accidental: '' },
  { spelled: 'G♭', label: 'ソ♭ / G♭', accidental: '♭' },
  { spelled: 'G♮', label: 'ソ♮ / G♮', accidental: '♮' },
  { spelled: 'A♭', label: 'ラ♭ / A♭', accidental: '♭' },
  { spelled: 'B♭', label: 'シ♭ / B♭', accidental: '♭' }
];

export const STAFF_CONFIG: Record<Clef, StaffConfigEntry> = {
  treble: {
    name: 'ト音記号',
    clef: '𝄞',
    positionMap: {
      C: 5,
      'D♭': 6,
      'E♭': 7,
      'E♮': 7,
      F: 1,
      'G♭': 2,
      'G♮': 2,
      'A♭': 3,
      'B♭': 4
    }
  },
  bass: {
    name: 'ヘ音記号',
    clef: '𝄢',
    positionMap: {
      C: 3,
      'D♭': 4,
      'E♭': 5,
      'E♮': 5,
      F: 6,
      'G♭': 7,
      'G♮': 7,
      'A♭': 8,
      'B♭': 9
    }
  }
};

export const staffData: readonly StaffDataEntry[] = [
  {
    id: 'treble-staff',
    listId: 'treble-list',
    name: 'ト音記号',
    clefSymbol: '',
    notes: [
      { step: 0, name: 'ファ', label: 'F5' },
      { step: 1, name: 'ミ', label: 'E5' },
      { step: 2, name: 'レ', label: 'D5' },
      { step: 3, name: 'ド', label: 'C5' },
      { step: 4, name: 'シ', label: 'B4' },
      { step: 5, name: 'ラ', label: 'A4' },
      { step: 6, name: 'ソ', label: 'G4' },
      { step: 7, name: 'ファ', label: 'F4' },
      { step: 8, name: 'ミ', label: 'E4' }
    ]
  },
  {
    id: 'bass-staff',
    listId: 'bass-list',
    name: 'ヘ音記号',
    clefSymbol: '',
    notes: [
      { step: 0, name: 'ラ', label: 'A3' },
      { step: 1, name: 'ソ', label: 'G3' },
      { step: 2, name: 'ファ', label: 'F3' },
      { step: 3, name: 'ミ', label: 'E3' },
      { step: 4, name: 'レ', label: 'D3' },
      { step: 5, name: 'ド', label: 'C3' },
      { step: 6, name: 'シ', label: 'B2' },
      { step: 7, name: 'ラ', label: 'A2' },
      { step: 8, name: 'ソ', label: 'G2' }
    ]
  }
];

// ---------- 音符よみ練習（piano-test）側の定義 ----------

export type Mode = Clef | 'mix';

export interface ClefDef {
  glyphPath: string;
  shift: number;
  octave: number;
  sigX: number;
  sigShift: number;
  name: string;
}

export interface NoteDef {
  name: string;
  short?: string;
  long?: string;
  step: number;
  letter: string;
}

export interface BlackKeyDef {
  semi: number;
  after: number;
  sharp: [string, string];
  flat: [string, string];
}

// shift: 音符の位置のずれ / octave: 鳴らす音の高さ / sigX: 調号の書き始め / sigShift: 調号の位置のずれ
// ト音記号は ド4〜ド5、ヘ音記号は ド3〜ド4（真ん中のド）
export const CLEFS: Record<Clef, ClefDef> = {
  treble: { glyphPath: G_CLEF, shift: 0, octave: 1, sigX: 70, sigShift: 0, name: 'ト音記号' },
  bass: { glyphPath: F_CLEF, shift: 5, octave: 0.5, sigX: 76, sigShift: -2, name: 'ヘ音記号' },
};

export const MODES: readonly Mode[] = ['treble', 'bass', 'mix'];

// step: 第1線を0として、線と間を1つずつ数えた位置（ト音記号のとき）
export const NOTES: readonly NoteDef[] = [
  { name: 'ド', short: '低いド', long: '低いほうのド', step: -2, letter: 'C' },
  { name: 'レ', step: -1, letter: 'D' },
  { name: 'ミ', step: 0, letter: 'E' },
  { name: 'ファ', step: 1, letter: 'F' },
  { name: 'ソ', step: 2, letter: 'G' },
  { name: 'ラ', step: 3, letter: 'A' },
  { name: 'シ', step: 4, letter: 'B' },
  { name: 'ド', short: '高いド', long: '高いほうのド', step: 5, letter: 'C' },
];

// 白鍵：低いドからの半音の数
export const WHITE_SEMI: readonly number[] = [0, 2, 4, 5, 7, 9, 11, 12];

// 黒鍵：after = 何本目の白鍵の右か
export const BLACK_KEYS: readonly BlackKeyDef[] = [
  { semi: 1, after: 1, sharp: ['ド', '♯'], flat: ['レ', '♭'] },
  { semi: 3, after: 2, sharp: ['レ', '♯'], flat: ['ミ', '♭'] },
  { semi: 6, after: 4, sharp: ['ファ', '♯'], flat: ['ソ', '♭'] },
  { semi: 8, after: 5, sharp: ['ソ', '♯'], flat: ['ラ', '♭'] },
  { semi: 10, after: 6, sharp: ['ラ', '♯'], flat: ['シ', '♭'] },
];

// 調号：♯は ファ→ド→ソ→レ…、♭は シ→ミ→ラ→レ… の順につく
export const MAX_KEY = 4;                            // ♯・♭は4つまで
export const SHARP_ORDER: readonly string[] = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
export const FLAT_ORDER: readonly string[] = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];
export const SHARP_POS: readonly number[] = [8, 5, 9, 6, 3, 7, 4];
export const FLAT_POS: readonly number[] = [4, 7, 3, 6, 2, 5, 1];
export const SHARP_STEP = 19;
export const FLAT_STEP = 17;        // 並べる間隔(px)

export const KEY_SEMI: Record<string, number> = {
  a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12,
};

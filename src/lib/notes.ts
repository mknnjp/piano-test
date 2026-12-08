import { G_CLEF, F_CLEF } from './glyphs.js';

export type Accidental = '' | '♭' | '♮';

export interface NotePoolEntry {
  spelled: string;
  label: string;
  accidental: Accidental;
}

export type Clef = 'treble' | 'bass';
export type Mode = Clef | 'mix';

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

// ---------- 音の位置の基準 ----------
// 全音階の位置は C4 を 0 として数える（D4=1 … B4=6, C5=7）。
// 五線上の position はそこから譜の下線の位置を引いたもので、下線が 0、1 上がると 1（半分が1単位）。
const LETTER_INDEX: Record<string, number> = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };

export const diatonicStep = (letter: string, octave: number): number => octave * 7 + LETTER_INDEX[letter];

// 五線の1番下の線：ト音記号は E4、ヘ音記号は G2
const BOTTOM_LINE: Record<Clef, number> = {
  treble: diatonicStep('E', 4),
  bass: diatonicStep('G', 2)
};

export const staffPosition = (clef: Clef, letter: string, octave: number): number =>
  diatonicStep(letter, octave) - BOTTOM_LINE[clef];

const LETTER_NAMES: Record<string, string> = { C: 'ド', D: 'レ', E: 'ミ', F: 'ファ', G: 'ソ', A: 'ラ', B: 'シ' };

// ---------- 音名クイズ（quiz）側の定義 ----------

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

// shift: 音符の位置のずれ / octave: 鳴らす音の高さ / sigX: 調号の書き始め / sigShift: 調号の位置のずれ
// ト音記号は ド4〜ド5、ヘ音記号は ド3〜ド4（真ん中のド）
export const CLEFS: Record<Clef, ClefDef> = {
  treble: { glyphPath: G_CLEF, shift: 0, octave: 1, sigX: 70, sigShift: 0, name: 'ト音記号' },
  bass: { glyphPath: F_CLEF, shift: 5, octave: 0.5, sigX: 76, sigShift: -2, name: 'ヘ音記号' },
};

// クイズで答える音のオクターブ：ト音は譜の上の音域、ヘ音は1オクターブ下で出す
const POOL_OCTAVE: Record<Clef, Record<string, number>> = {
  treble: { C: 5, D: 5, E: 5, F: 4, G: 4, A: 4, B: 4 },
  bass: { C: 3, D: 3, E: 3, F: 3, G: 3, A: 3, B: 3 }
};

const positionMapFor = (clef: Clef): Record<string, number> =>
  Object.fromEntries(
    NOTE_POOL.map((note) => {
      const letter = note.spelled.charAt(0);
      return [note.spelled, staffPosition(clef, letter, POOL_OCTAVE[clef][letter])];
    })
  );

export const STAFF_CONFIG: Record<Clef, StaffConfigEntry> = {
  treble: {
    name: CLEFS.treble.name,
    clef: '𝄞',
    positionMap: positionMapFor('treble')
  },
  bass: {
    name: CLEFS.bass.name,
    clef: '𝄢',
    positionMap: positionMapFor('bass')
  }
};

// 音の位置一覧：譜の上から下へ並べる音符。step は上から 0、label は「音名＋オクターブ」
const STAFF_NOTES: Record<Clef, readonly { letter: string; octave: number }[]> = {
  treble: [
    { letter: 'F', octave: 5 },
    { letter: 'E', octave: 5 },
    { letter: 'D', octave: 5 },
    { letter: 'C', octave: 5 },
    { letter: 'B', octave: 4 },
    { letter: 'A', octave: 4 },
    { letter: 'G', octave: 4 },
    { letter: 'F', octave: 4 },
    { letter: 'E', octave: 4 }
  ],
  bass: [
    { letter: 'A', octave: 3 },
    { letter: 'G', octave: 3 },
    { letter: 'F', octave: 3 },
    { letter: 'E', octave: 3 },
    { letter: 'D', octave: 3 },
    { letter: 'C', octave: 3 },
    { letter: 'B', octave: 2 },
    { letter: 'A', octave: 2 },
    { letter: 'G', octave: 2 }
  ]
};

const staffDataFor = (clef: Clef, id: string, listId: string): StaffDataEntry => ({
  id,
  listId,
  name: CLEFS[clef].name,
  clefSymbol: '',
  notes: STAFF_NOTES[clef].map((note, index) => ({
    step: index,
    name: LETTER_NAMES[note.letter],
    label: `${note.letter}${note.octave}`
  }))
});

export const staffData: readonly StaffDataEntry[] = [
  staffDataFor('treble', 'treble-staff', 'treble-list'),
  staffDataFor('bass', 'bass-staff', 'bass-list')
];

// ---------- 音符よみ練習（piano-test）側の定義 ----------

export const MODES: readonly Mode[] = ['treble', 'bass', 'mix'];

// step: 第1線を0として、線と間を1つずつ数えた位置（ト音記号のとき）
export const NOTES: readonly NoteDef[] = (
  [
    { name: 'ド', short: '低いド', long: '低いほうのド', letter: 'C', octave: 4 },
    { name: 'レ', letter: 'D', octave: 4 },
    { name: 'ミ', letter: 'E', octave: 4 },
    { name: 'ファ', letter: 'F', octave: 4 },
    { name: 'ソ', letter: 'G', octave: 4 },
    { name: 'ラ', letter: 'A', octave: 4 },
    { name: 'シ', letter: 'B', octave: 4 },
    { name: 'ド', short: '高いド', long: '高いほうのド', letter: 'C', octave: 5 }
  ]
).map((note) => ({ ...note, step: staffPosition('treble', note.letter, note.octave) }));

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

// ---------- 調号の判定 ----------

export type AccidentalSign = -1 | 0 | 1;

// key: +n なら♯がn個、-n なら♭がn個、0 は調号なし
export const accidentalOf = (key: number, noteIndex: number): AccidentalSign => {
  const letter = NOTES[noteIndex].letter;
  if (key > 0) return SHARP_ORDER.slice(0, key).includes(letter) ? 1 : 0;
  if (key < 0) return FLAT_ORDER.slice(0, -key).includes(letter) ? -1 : 0;
  return 0;
};

export const symbolOf = (accidental: number): string => {
  return accidental > 0 ? '♯' : accidental < 0 ? '♭' : '';
};

import { NOTES, CLEFS, type Clef } from './notes.js';

export const STAFF_SPACING = 20;          // 五線の間隔(px)
export const BOTTOM = 160;     // 第1線のy
export const FONT_UNIT_PX = STAFF_SPACING / 250;     // フォント単位→px（1間 = 250単位）
export const GLYPH_MID = 134;  // 音符・♯・♭の「中心の高さ」（フォント単位）
export const ROUND = 10;       // 1セットの問題数
export const NOTE_X = 186;     // 出題の音符のx
export const STAFF_W = 320;    // 出題の譜面の幅

export interface Question {
  clef: Clef;
  noteIndex: number;
  key: number;
  accidental: number;
}

export const posOf = (question: Pick<Question, 'clef' | 'noteIndex'>): number => {
  return NOTES[question.noteIndex].step + CLEFS[question.clef].shift;
};

export const yOf = (position: number): number => {
  return BOTTOM - position * STAFF_SPACING / 2;
};

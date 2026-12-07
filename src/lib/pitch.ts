import { NOTES, WHITE_SEMI, BLACK_KEYS, CLEFS, type Clef } from './notes.js';
import { symbolOf } from './accidentals.js';
import type { Question } from './staff2.js';

export const targetSemi = (question: Question): number => {
  return WHITE_SEMI[question.noteIndex] + question.accidental;
};

export const freqOf = (clef: Clef, semi: number): number => {
  return 261.63 * Math.pow(2, semi / 12) * CLEFS[clef].octave;
};

export const fullName = (index: number): string => {
  return NOTES[index].long || NOTES[index].name;
};

export const shortName = (index: number): string => {
  return NOTES[index].short || NOTES[index].name;
};

// 問題の音の名前（♯・♭がつくときは「ファ♯」のように）
export const qName = (question: Question): string => {
  return question.accidental ? NOTES[question.noteIndex].name + symbolOf(question.accidental) : fullName(question.noteIndex);
};

export const qLabel = (question: Question): string => {
  return question.accidental ? NOTES[question.noteIndex].name + symbolOf(question.accidental) : shortName(question.noteIndex);
};

// 押した鍵盤の名前（黒鍵は、調号が♭なら♭の名前で呼ぶ）
export const semiName = (semi: number, key: number): string => {
  const whiteIndex = WHITE_SEMI.indexOf(semi);
  if (whiteIndex >= 0) return shortName(whiteIndex);
  const blackKeyDef = BLACK_KEYS.find((blackKey) => blackKey.semi === semi);
  if (!blackKeyDef) return '';
  return (key < 0 ? blackKeyDef.flat : blackKeyDef.sharp).join('');
};

export const fmtSec = (milliseconds: number): string => {
  return (milliseconds / 1000).toFixed(1) + '秒';
};

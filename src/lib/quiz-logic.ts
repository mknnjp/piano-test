import { NOTE_POOL, type Clef, type NotePoolEntry } from './notes.js';
import { pick, type Rng } from './random.js';

export interface QuizNote extends NotePoolEntry {
  clef: Clef;
}

export const pickRandomNote = (rng: Rng = Math.random): QuizNote => {
  const baseNote = pick(NOTE_POOL, rng);
  const clef: Clef = rng() > 0.5 ? 'treble' : 'bass';
  return { ...baseNote, clef };
};

export const checkAnswer = (spelled: string, currentNote: QuizNote | null): boolean => {
  if (!currentNote) {
    return false;
  }
  return spelled === currentNote.spelled;
};

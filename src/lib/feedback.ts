import { WHITE_SEMI, symbolOf } from './notes.js';
import { targetSemi } from './pitch.js';
import type { Question } from './staff2.js';

export interface FeedbackText {
  lead: string;
  extra: string;
}

// answer() 内の励まし文分岐をそのまま純粋関数化したもの。
// lead: 先頭の励まし文、extra: 調号などの補足。
export const feedbackFor = (question: Question, chosenSemi: number): FeedbackText => {
  const target = targetSemi(question);
  const base = WHITE_SEMI[question.noteIndex];
  let lead = '正しくは';
  let extra = '';
  if (question.accidental) extra = `調号の${symbolOf(question.accidental)}がつく音`;
  if (question.accidental && chosenSemi === base) lead = 'おしい。正しくは';
  else if (!question.accidental && question.key && Math.abs(chosenSemi - base) === 1) {
    lead = 'おしい。正しくは';
    extra = '調号はつかない音';
  } else if ((chosenSemi === 0 && target === 12) || (chosenSemi === 12 && target === 0)) {
    lead = 'おしい。正しくは';
  }
  return { lead, extra };
};

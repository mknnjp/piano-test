import { describe, it, expect } from 'vitest';
import { feedbackFor, type FeedbackText } from '../src/lib/feedback.js';
import type { Question } from '../src/lib/staff2.js';

const question = (noteIndex: number, key: number, accidental: number): Question => ({
  clef: 'treble',
  noteIndex,
  key,
  accidental,
});

interface FeedbackForCase {
  description: string;
  condition: {
    question: Question;
    chosenSemi: number;
  };
  expected: FeedbackText;
}

const feedbackForCases: readonly FeedbackForCase[] = [
  {
    description: 'シ♭問題で白鍵シを選んだときは「おしい」＋♭の補足',
    condition: { question: question(6, -1, -1), chosenSemi: 11 },
    expected: { lead: 'おしい。正しくは', extra: '調号の♭がつく音' },
  },
  {
    description: '♭1個の調号で調号が付かないドの隣の黒鍵を選んだときは「調号はつかない音」',
    condition: { question: question(0, -1, 0), chosenSemi: 1 },
    expected: { lead: 'おしい。正しくは', extra: '調号はつかない音' },
  },
  {
    description: '高いドに対して低いドを選んだときは「おしい」',
    condition: { question: question(7, 0, 0), chosenSemi: 0 },
    expected: { lead: 'おしい。正しくは', extra: '' },
  },
  {
    description: '低いドに対して高いドを選んだときは「おしい」',
    condition: { question: question(0, 0, 0), chosenSemi: 12 },
    expected: { lead: 'おしい。正しくは', extra: '' },
  },
  {
    description: '通常の不正解は「正しくは」だけ',
    condition: { question: question(0, 0, 0), chosenSemi: 2 },
    expected: { lead: '正しくは', extra: '' },
  },
  {
    description: '♭付き問題で別の音を選んだときは通常文＋♭の補足',
    condition: { question: question(6, -1, -1), chosenSemi: 0 },
    expected: { lead: '正しくは', extra: '調号の♭がつく音' },
  },
];

describe('feedbackFor', () => {
  it.each(feedbackForCases)('$description', ({ condition, expected }) => {
    expect(feedbackFor(condition.question, condition.chosenSemi)).toEqual(expected);
  });
});

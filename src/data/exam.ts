export const EXAM_DURATION_SECONDS = 120 * 60;
export const EXAM_PASS_SCORE = 70;
export const EXAM_POINTS = { single: 1.5, multiple: 2 } as const;

// Each pair gives the single-choice and multiple-choice quotas for the scored chapters.
export const EXAM_DISTRIBUTION = [
  [5, 2],
  [3, 2],
  [4, 2],
  [4, 2],
  [4, 2],
  [4, 2],
  [4, 2],
  [3, 3],
  [4, 2],
  [5, 1],
] as const;

export const EXAM_SINGLE_COUNT = EXAM_DISTRIBUTION.reduce((sum, [single]) => sum + single, 0);
export const EXAM_MULTIPLE_COUNT = EXAM_DISTRIBUTION.reduce((sum, [, multiple]) => sum + multiple, 0);
export const EXAM_QUESTION_COUNT = EXAM_SINGLE_COUNT + EXAM_MULTIPLE_COUNT;

export const PAPER_NAMES = {
  full: '标准全卷',
  quick: '随机短卷',
  history: '样题考点短卷',
  dec: '12 月专项短卷',
} as const;
export type PaperMode = keyof typeof PAPER_NAMES;
export const SHORT_POINTS = { single: 6, multiple: 8 } as const;
export function paperMode(mode: unknown): PaperMode {
  return mode === 'dec' || mode === 'history' || mode === 'quick' ? mode : 'full';
}
export function durationFor(mode?: PaperMode) {
  return paperMode(mode) === 'full' ? EXAM_DURATION_SECONDS : 30 * 60;
}
export function sizeFor(mode?: PaperMode) {
  return paperMode(mode) === 'full' ? EXAM_QUESTION_COUNT : 15;
}

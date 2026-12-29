import { persistent, tabStore } from './browserStore';
import { getQuestionsByIds } from './questionService';
import { Question } from '../types';

export const RANDOM_SESSION_KEY = 'fde-random-session';
export const ROUNDS_KEY = 'fde-study-rounds';
export interface Round {
  path: string;
  title: string;
  questions: Question[];
  back?: string;
  next?: { path: string; label: string };
}
export interface RandomSession {
  questions: Question[];
  currentIndex: number;
  answers: Record<string, string[]>;
  submitted: string[];
  retry?: boolean;
  seed?: number;
}
type Snapshot = Omit<RandomSession, 'questions'> & { ids: string[]; title?: string; path?: string };

function snapshot(data: RandomSession): Snapshot {
  const { questions, ...state } = data;
  return { ...state, ids: questions.map((q) => q.id) };
}

function revive(data: Snapshot, pool?: Question[]): RandomSession | null {
  if (
    !data ||
    !Array.isArray(data.ids) ||
    !data.answers ||
    typeof data.answers !== 'object' ||
    !Array.isArray(data.submitted)
  )
    return null;
  const byId = new Map((pool || getQuestionsByIds(data.ids)).map((q) => [q.id, q]));
  const questions = [...new Set(data.ids)].flatMap((id) => byId.get(id) ?? []);
  if (!questions.length) return null;
  const answers: Record<string, string[]> = {};
  for (const q of questions) {
    const answer = data.answers[q.id];
    if (
      Array.isArray(answer) &&
      (q.type !== 'single' || answer.length <= 1) &&
      answer.every((label) => q.options.some((opt) => opt.label === label))
    ) {
      answers[q.id] = [...new Set(answer)];
    }
  }
  const prev = questions.findIndex((q) => q.id === data.ids[data.currentIndex]);
  return {
    questions,
    answers,
    currentIndex:
      prev >= 0
        ? prev
        : Number.isInteger(data.currentIndex)
          ? Math.max(0, Math.min(data.currentIndex, questions.length - 1))
          : 0,
    submitted: [...new Set(data.submitted)].filter((id) => byId.has(id) && answers[id]?.length),
    retry: data.retry === true,
    seed: Number.isSafeInteger(data.seed) ? data.seed : 0,
  };
}

export function loadRandomSession(): RandomSession | null {
  try {
    return revive(JSON.parse(tabStore.getItem(RANDOM_SESSION_KEY) || 'null'));
  } catch {
    return null;
  }
}

export function saveRandomSession(session: RandomSession): void {
  if (!session.questions.length) {
    tabStore.removeItem(RANDOM_SESSION_KEY);
    return;
  }
  tabStore.setItem(RANDOM_SESSION_KEY, JSON.stringify(snapshot(session)));
}

// Keep only compact ID-based snapshots. The question bank remains the source of truth.
function snapshots(): Snapshot[] {
  try {
    const list = JSON.parse(persistent.getItem(ROUNDS_KEY) || '[]');
    return Array.isArray(list)
      ? list.filter(
          (s) =>
            s &&
            typeof s.path === 'string' &&
            /^\/practice\?[a-zA-Z0-9_.=&%-]+$/.test(s.path) &&
            typeof s.title === 'string',
        )
      : [];
  } catch {
    return [];
  }
}

export function recentRound() {
  for (const data of snapshots()) {
    const state = revive(data);
    if (
      state &&
      state.submitted.length < state.questions.length &&
      (state.submitted.length || state.currentIndex || Object.values(state.answers).some((a) => a.length))
    ) {
      return {
        path: data.path!,
        title: data.title!,
        done: state.submitted.length,
        count: state.questions.length,
      };
    }
  }
  return null;
}
export function restoreRound(round: Round) {
  const data = snapshots().find((s) => s.path === round.path);
  if (!data) return null;
  const restored = revive(data, round.questions);
  if (restored && !restored.retry) {
    const known = new Set(restored.questions.map((q) => q.id));
    restored.questions.push(...round.questions.filter((q) => !known.has(q.id)));
  }
  return restored;
}

export function saveRound(round: Round, session: RandomSession) {
  const rest = snapshots().filter((data) => data.path !== round.path);
  if (session.questions.length) rest.unshift({ ...snapshot(session), title: round.title, path: round.path });
  persistent.setItem(ROUNDS_KEY, JSON.stringify(rest.slice(0, 12)));
}

// Keep canonical answers in storage. A replay changes only the displayed letters.
export function displayQuestion(question: Question, answers: string[], seed = 0) {
  const permutation = [...question.options];
  if (seed) {
    let n = seed;
    for (const char of question.id) n = (Math.imul(n, 31) + char.charCodeAt(0)) >>> 0;
    for (let i = permutation.length - 1; i > 0; i--) {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
      const j = n % (i + 1);
      [permutation[i], permutation[j]] = [permutation[j], permutation[i]];
    }
    if (permutation.every((o, i) => o.label === question.options[i].label))
      permutation.push(permutation.shift()!);
  }
  const entries = permutation.map((o, i) => ({ original: o.label, label: question.options[i].label }));
  const toView = (values: string[]) => entries.filter((e) => values.includes(e.original)).map((e) => e.label);
  return {
    question: !seed
      ? question
      : {
          ...question,
          answer: toView(question.answer),
          options: permutation.map((option, i) => ({ ...option, label: entries[i].label })),
        },
    answers: toView(answers),
    toOriginal: (values: string[]) =>
      entries
        .filter((e) => values.includes(e.label))
        .map((e) => e.original)
        .sort(),
  };
}

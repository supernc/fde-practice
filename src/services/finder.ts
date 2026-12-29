import type { Question } from '../types';
import type { Round } from './practiceSession';
import { getAllQuestions, getQuestionById } from '../data';

function normalize(input: string) {
  return input
    .normalize('NFKC')
    .toLowerCase()
    .replace(/codebuddy/g, 'workbuddycode')
    .replace(/[\s·_-]/g, '');
}

export function searchQuestions(input: string, pool = getAllQuestions()) {
  const keywords = input.trim().split(/\s+/).map(normalize).filter(Boolean);
  if (!keywords.length) return [];
  const exact = pool.find((q) => q.id.toLowerCase() === input.trim().toLowerCase());
  if (exact) return [exact];
  return pool.filter((q) => {
    const searchable = normalize(
      [
        q.id,
        q.subChapter,
        q.focus,
        ...q.tags,
        q.stem,
        q.analysis,
        ...q.options.flatMap((o) => [o.text, o.reason]),
      ].join(' '),
    );
    return keywords.every((k) => searchable.includes(k));
  });
}

// Use a stable set of other questions, so the learner can come back from a lesson
// without the just-submitted item vanishing from the review.
export function related(question: Question) {
  const same = getAllQuestions().filter((q) => q.id !== question.id && q.subChapter === question.subChapter);
  return same.sort((a, b) => Number(a.type === question.type) - Number(b.type === question.type)).slice(0, 3);
}
export function targetRound(params: URLSearchParams): Round | null {
  const isRelated = params.has('near');
  const q = getQuestionById(params.get(isRelated ? 'near' : 'item') || '');
  if (!q) return null;
  const items = isRelated ? related(q) : [q];
  if (!items.length) return null;
  return {
    title: isRelated ? '同考点练习' : '单题练习 · ' + q.id,
    path: '/practice?' + (isRelated ? 'near=' : 'item=') + encodeURIComponent(q.id),
    questions: items,
    next:
      !isRelated && related(q).length
        ? { path: '/practice?near=' + encodeURIComponent(q.id), label: '换个场景练同一考点' }
        : undefined,
  };
}

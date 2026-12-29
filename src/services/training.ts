import { targetRound } from './finder';
import sources from '../data/sources.json';
import { chapters } from '../data/chapters';
import { getAllQuestions, getQuestionsByChapter, getQuestionsBySubChapter, getQuestionById } from '../data';
import type { Round } from './practiceSession';
import type { Question } from '../types';

const bank = getAllQuestions();
const diagnostic = [
  'sample-14',
  'sample-05',
  'sample-10',
  'sample-12',
  'sample-11',
  'sample-04',
  'sample-02',
  'sample-18',
  'sample-17',
  'sample-01',
];
export const sets = [
  {
    key: 'check',
    title: '十章摸底',
    description: '每章 1 题，做完按错因回到对应小节。',
    questions: diagnostic.map((id) => getQuestionById(id)!),
  },
  ...(['sample', 'dec', 'field', 'history'] as const).map((key) => ({
    key,
    ...sources[key],
    questions:
      key === 'history'
        ? bank.filter((q) => q.historical).sort((a, b) => a.historical! - b.historical!)
        : bank.filter((q) => q.track === key),
  })),
  {
    key: 'drill',
    title: '辨析专练',
    description: '练习反向提问、数值计算与条件判断。',
    questions: bank.filter((q) => q.tags.includes('辨析专练')),
  },
  {
    key: 'guide',
    title: '考纲专项',
    description: '覆盖计分章节的 61 个小节，按章节顺序练习。',
    questions: bank.filter((q) => q.tags.includes('考纲专项')),
  },
];
const follow: Record<string, string> = {
  check: 'sample',
  sample: 'dec',
  dec: 'field',
  field: 'drill',
  history: 'dec',
};
export const lessonPath = (q: Question) => `/practice?chapter=${q.chapter}&sub=${q.subChapter}`;

export function findRound(params: URLSearchParams): Round | null {
  if (params.has('near') || params.has('item')) return targetRound(params);
  const set = sets.find((s) => s.key === params.get('set'));
  if (set) {
    const next = sets.find((s) => s.key === follow[set.key]);
    return {
      path: '/practice?set=' + set.key,
      title: set.title,
      questions: set.questions,
      next: next
        ? { path: '/practice?set=' + next.key, label: '接着练 · ' + next.title }
        : { path: '/exam', label: '进入模拟考试' },
    };
  }
  const chapter = chapters.find((c) => c.id === Number(params.get('chapter')));
  if (!chapter) return null;
  const sub = chapter.subChapters.find((s) => s.id === params.get('sub'));
  const path = '/practice?chapter=' + chapter.id;
  if (sub) {
    const next = chapter.subChapters[chapter.subChapters.indexOf(sub) + 1];
    return {
      path: path + '&sub=' + sub.id,
      title: sub.id + ' ' + sub.name,
      questions: getQuestionsBySubChapter(sub.id),
      next: next
        ? { path: path + '&sub=' + next.id, label: '下一节 · ' + next.name }
        : { path: '/learn?chapter=' + chapter.id, label: '回顾本章笔记' },
    };
  }
  return {
    path,
    title: '第 ' + chapter.id + ' 章 · ' + chapter.name,
    questions: getQuestionsByChapter(chapter.id),
    next:
      chapter.id < chapters.length
        ? { path: '/learn?chapter=' + (chapter.id + 1), label: '学习下一章' }
        : undefined,
  };
}

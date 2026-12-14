import archive from '../../data/archive-v2.json';
import { getFavorites, getNotes, getWrongQuestions, toggleFavorite } from '../../services/storage';
import type { Question } from '../../types';
import QuestionCard from './QuestionCard';

export default function ArchivedQuestions({ ids, onRemoveWrong }: {
  ids: string[];
  onRemoveWrong: (id: string) => void;
}) {
  const saved = new Set(ids);
  const wrong = getWrongQuestions();
  const favorites = getFavorites();
  const notes = getNotes();
  const questions = (archive as Question[]).filter(q => saved.has(q.id));
  return (
    <div className="mt-3 space-y-2">
      {questions.map((q, index) => (
        <details key={q.id} className="rounded-lg bg-bg-secondary p-3">
          <summary className="cursor-pointer text-sm leading-6">
            <span className="mr-2 text-primary-light">
              {wrong.has(q.id) && '错题 '}{favorites.has(q.id) && '收藏 '}{notes[q.id] && '备注 '}
            </span>
            {q.stem}
          </summary>
          <QuestionCard question={q} index={index} total={questions.length} userAnswer={q.answer}
            onAnswer={() => {}} showResult referenceOnly isFavorited={favorites.has(q.id)} onToggleFavorite={toggleFavorite} />
          {wrong.has(q.id) && <button onClick={() => onRemoveWrong(q.id)} className="mt-2 text-sm text-text-secondary">
            从旧版错题中移除
          </button>}
        </details>
      ))}
    </div>
  );
}

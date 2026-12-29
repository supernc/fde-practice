import QuestionFinder from '../components/question/QuestionFinder';
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, ChevronRight } from 'lucide-react';
import { chapters } from '../data/chapters';
import { getQuestionsByChapter, getQuestionsBySubChapter } from '../data';
import { getAnswerRecords } from '../services/storage';
import { findRound, sets } from '../services/training';
import { recentRound } from '../services/practiceSession';
import StudyRun from '../components/question/StudyRun';

export function PracticeSets({ compact = false }: { compact?: boolean }) {
  const covered = new Set(getAnswerRecords().map((r) => r.questionId));
  return (
    <div>
      {sets
        .filter((s) => !compact || ['sample', 'dec', 'field'].includes(s.key))
        .map((s) => (
          <Link to={'/practice?set=' + s.key} className="list-row" key={s.key}>
            <span className="min-w-0">
              <strong className="block font-semibold">{s.title}</strong>
              <span className="block text-sm text-text-secondary mt-1">{s.description}</span>
            </span>
            <span className="inline-flex items-center gap-1 shrink-0 text-sm text-primary-light">
              {s.questions.filter((q) => covered.has(q.id)).length}/{s.questions.length}
              <ChevronRight size={16} />
            </span>
          </Link>
        ))}
    </div>
  );
}

export default function PracticePage() {
  const [params] = useSearchParams();

  const round = useMemo(() => findRound(params), [params]);
  if (round) return <StudyRun round={round} key={round.path} />;
  const recent = recentRound();
  return (
    <div className="space-y-5">
      <QuestionFinder />
      {recent && (
        <Link className="resume-line" to={recent.path}>
          继续上次练习 · {recent.title}（{recent.done}/{recent.count}）<ChevronRight size={18} />
        </Link>
      )}
      <div className="grid xl:grid-cols-[1fr_1.2fr] gap-5 items-start">
        <section className="panel">
          <h1 className="section-title">按考法练</h1>
          <p className="text-sm text-text-secondary mt-2">
            右侧为已练题数 / 该组总题数。同一道题在不同入口共用学习记录。
          </p>
          <PracticeSets />
          <Link className="inline-flex gap-2 items-center mt-4 text-primary-light text-sm" to="/resources">
            <BookOpen size={16} />
            查看题源和适用范围
          </Link>
        </section>
        <section className="panel">
          <h2 className="section-title">按章节练</h2>
          {chapters.map((c) => (
            <div key={c.id} className="chapter-row">
              <details>
                <summary>
                  <span className="text-primary-light mr-2">{String(c.id).padStart(2, '0')}</span>
                  {c.name}
                </summary>
                <div className="divide-y divide-white/5 py-1">
                  {c.subChapters.map((sub) => (
                    <Link
                      className="flex gap-3 text-sm py-3 text-text-secondary hover:text-primary-light"
                      key={sub.id}
                      to={`/practice?chapter=${c.id}&sub=${sub.id}`}
                    >
                      <span>
                        {sub.id} {sub.name}
                      </span>
                      <span className="ml-auto shrink-0">{getQuestionsBySubChapter(sub.id).length} 题</span>
                    </Link>
                  ))}
                </div>
              </details>
              <Link
                className="chapter-start"
                to={'/practice?chapter=' + c.id}
                aria-label={c.name + ' 整章练习'}
              >
                练 {getQuestionsByChapter(c.id).length} 题
              </Link>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

import { related } from '../../services/finder';
import { ExternalLink, CheckCircle, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import sources from '../../data/sources.json';
import { Question } from '../../types';
import { courseChapters } from '../../data/chapters';
import Badge from '../common/Badge';

interface AnalysisPanelProps {
  question: Question;
  correctAnswer: string[];
  userAnswer: string[];
  isCorrect: boolean;
  referenceOnly: boolean;
  subChapter: string;
  analysis: string;
  tags: string[];
  wikiUrl?: string;
}

export default function AnalysisPanel({
  question,
  correctAnswer,
  userAnswer,
  isCorrect,
  referenceOnly,
  subChapter,
  analysis,
  tags,
  wikiUrl,
}: AnalysisPanelProps) {
  const ref = question.track && sources[question.track];
  const note = courseChapters
    .find((ch) => ch.id === question.chapter)
    ?.notes.find((n) => n.id === subChapter);
  const relatedCount = related(question).length;
  const missed = correctAnswer.filter((k) => !userAnswer.includes(k));
  const extra = userAnswer.filter((k) => !correctAnswer.includes(k));
  return (
    <div
      data-feedback=""
      className="scroll-mt-20 mb-5 rounded-xl bg-bg-card/50 border border-white/5 overflow-hidden animate-slide-up"
    >
      {/* Result banner */}
      <div
        className={`flex flex-wrap items-center gap-2 px-4 py-2.5 ${
          isCorrect ? 'bg-success/10 border-b border-success/10' : 'bg-danger/10 border-b border-danger/10'
        }`}
      >
        {referenceOnly ? null : isCorrect ? (
          <CheckCircle size={16} className="text-success" />
        ) : (
          <XCircle size={16} className="text-danger" />
        )}
        <span className={`text-sm font-medium ${isCorrect ? 'text-success' : 'text-danger'}`}>
          {referenceOnly ? '答案回顾' : isCorrect ? '回答正确' : '回答错误'}
        </span>
        <span className="text-xs text-text-secondary ml-auto">
          正确答案：<span className="text-text-primary font-medium">{correctAnswer.join(', ')}</span>
          {!isCorrect && !referenceOnly && (
            <>
              {'　'}你的答案：
              <span className="text-danger font-medium">
                {userAnswer.length > 0 ? userAnswer.join(', ') : '未作答'}
              </span>
            </>
          )}
        </span>
      </div>

      {/* Analysis content */}
      <div className="px-4 py-3 space-y-2">
        <div>
          <p className="text-sm font-semibold text-primary-light mb-1">
            {referenceOnly ? '解题思路' : '关键区别'}
          </p>
          <p className="text-[15px] text-text-primary leading-6 whitespace-pre-line">{analysis}</p>
        </div>

        {!referenceOnly && !isCorrect && userAnswer.length > 0 && question.type === 'multiple' && (
          <p className="text-sm">
            {extra.length > 0 && <span className="text-danger mr-3">错选 {extra.join('、')}</span>}
            {missed.length > 0 && <span className="text-warning">漏选 {missed.join('、')}</span>}
          </p>
        )}
        {note && (
          <details className="reading-note">
            <summary>回顾本节 · {note.title}</summary>
            <p className="font-medium text-sm text-success">{note.recall}</p>
            <p className="reading-copy">{note.body}</p>
          </details>
        )}
        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Link
              className="text-sm text-primary-light hover:underline"
              to={`/learn?chapter=${subChapter.split('.')[0]}&lesson=${subChapter}`}
            >
              考点：第 {subChapter} 节 · {tags[0]}
            </Link>
            {tags.slice(1).map((tag) => (
              <Badge key={tag} variant="primary" size="sm">
                {tag}
              </Badge>
            ))}
            {wikiUrl && (
              <a
                href={wikiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary-light hover:underline"
              >
                官方课程 <ExternalLink size={12} />
              </a>
            )}
          </div>
        )}
        {(ref || question.historical) && (
          <div className="text-sm text-text-secondary leading-6">
            <span>选题参考 · </span>
            {ref && (
              <a className="text-primary-light" href={ref.url} target="_blank" rel="noreferrer">
                {ref.label} ↗{' '}
              </a>
            )}
            {question.historical && (
              <a className="text-primary-light" href={sources.history.url} target="_blank" rel="noreferrer">
                历史样题 {question.historical} ↗
              </a>
            )}
            <span className="block">本站原创练习，依据题设解析。公开整理不代表官方判分。</span>
          </div>
        )}
        {relatedCount > 0 && (
          <Link
            className="inline-flex items-center min-h-10 text-sm text-primary-light font-semibold"
            to={'/practice?near=' + encodeURIComponent(question.id)}
          >
            同考点再练 · {relatedCount} 题 →
          </Link>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, XCircle, Clock, Target, RotateCcw, Home, BookOpen } from 'lucide-react';
import { PAPER_NAMES, paperMode } from '../../data/exam';
import { isAnswerCorrect } from '../../services/examService';
import { ExamRecord, Question } from '../../types';
import { chapters } from '../../data/chapters';
import Button from '../common/Button';
import QuestionCard from '../question/QuestionCard';

interface ExamResultProps {
  record: ExamRecord;
  questions: Question[];
  onRetry: () => void;
}

export default function ExamResult({ record, questions, onRetry }: ExamResultProps) {
  const navigate = useNavigate();
  const [reviewIndex, setReviewIndex] = useState(0);
  const [filter, setFilter] = useState<'all' | 'wrong' | 'blank'>('all');
  const items = questions.map((q, index) => {
    const answer = record.answers[q.id] || [];
    const status = !answer.length ? 'blank' : isAnswerCorrect(answer, q.answer, q.type) ? 'correct' : 'wrong';
    return { q, index, status };
  });
  const options = items.filter((i) => filter === 'all' || i.status === filter);
  const duration = Math.round((record.endTime - record.startTime) / 60000);

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <h1 className="text-center text-xl font-semibold mb-5">
        {PAPER_NAMES[paperMode(record.paper)]} · 作答结果
      </h1>
      <div className="text-center mb-8">
        <div
          className={`inline-flex items-center justify-center w-32 h-32 rounded-full mb-4 ${
            record.passed
              ? 'bg-gradient-to-br from-success/20 to-success/5 ring-4 ring-success/20'
              : 'bg-gradient-to-br from-danger/20 to-danger/5 ring-4 ring-danger/20'
          }`}
        >
          {record.passed ? (
            <Trophy size={48} className="text-success" />
          ) : (
            <XCircle size={48} className="text-danger" />
          )}
        </div>

        <div className={`text-5xl font-bold mb-2 ${record.passed ? 'text-success' : 'text-danger'}`}>
          {record.score}
          <span className="text-lg text-text-secondary font-normal ml-1">/ 100</span>
        </div>

        <p className={`text-lg font-medium ${record.passed ? 'text-success' : 'text-danger'}`}>
          {record.passed ? '已通过' : '未通过'}
        </p>
        <p className="text-sm text-text-secondary mt-1">及格线：70分</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-3 mb-8">
        <div className="card-glow rounded-xl bg-bg-secondary p-4 text-center">
          <Target size={20} className="text-primary-light mx-auto mb-2" />
          <div className="text-xl font-bold text-text-primary">
            {record.correctCount}/{record.totalQuestions}
          </div>
          <div className="text-xs text-text-secondary">正确题数</div>
        </div>
        <div className="card-glow rounded-xl bg-bg-secondary p-4 text-center">
          <Clock size={20} className="text-primary-cyan mx-auto mb-2" />
          <div className="text-xl font-bold text-text-primary">{duration} 分钟</div>
          <div className="text-xs text-text-secondary">用时</div>
        </div>
        <div className="card-glow rounded-xl bg-bg-secondary p-4 text-center">
          <Target size={20} className="text-warning mx-auto mb-2" />
          <div className="text-xl font-bold text-text-primary">
            {Math.round((record.correctCount / record.totalQuestions) * 100)}%
          </div>
          <div className="text-xs text-text-secondary">正确率</div>
        </div>
      </div>

      {/* Chapter scores */}
      <div className="card-glow rounded-xl bg-bg-secondary p-5 mb-8">
        <h2 className="text-base font-semibold mb-4">各章节正确率</h2>
        <div className="space-y-3">
          {chapters.map((ch) => {
            const scores = record.chapterScores[ch.id];
            if (!scores) return null;
            const rate = scores.total > 0 ? Math.round((scores.correct / scores.total) * 100) : 0;
            return (
              <div key={ch.id} className="flex items-center gap-3">
                <button
                  className="text-left text-xs text-primary-light w-24 sm:w-32 flex-shrink-0 truncate hover:underline"
                  title={'复习：' + ch.name}
                  onClick={() => navigate('/learn?chapter=' + ch.id)}
                >
                  {ch.name}
                </button>
                <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      rate >= 70 ? 'bg-success' : rate >= 50 ? 'bg-warning' : 'bg-danger'
                    }`}
                    style={{ width: `${rate}%` }}
                  />
                </div>
                <span
                  className={`text-xs font-medium w-16 text-right ${
                    rate >= 70 ? 'text-success' : rate >= 50 ? 'text-warning' : 'text-danger'
                  }`}
                >
                  {scores.correct}/{scores.total} ({rate}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <details className="card-glow rounded-xl bg-bg-secondary p-4 mb-8">
        <summary className="cursor-pointer font-semibold text-text-primary">回看本卷答案与解析</summary>
        <div className="mt-4 space-y-3">
          <div className="flex gap-2 flex-wrap">
            {(['all', 'wrong', 'blank'] as const).map((key) => {
              const list = items.filter((i) => key === 'all' || i.status === key);
              return (
                <Button
                  key={key}
                  size="sm"
                  variant={key === filter ? 'primary' : 'secondary'}
                  disabled={!list.length}
                  aria-pressed={key === filter}
                  onClick={() => {
                    setFilter(key);
                    setReviewIndex(list[0].index);
                  }}
                >
                  {{ all: '全部', wrong: '错题', blank: '未答' }[key]} {list.length}
                </Button>
              );
            })}
          </div>
          <label htmlFor="review-question" className="text-sm text-text-secondary mr-2">
            选择题号
          </label>
          <select
            id="review-question"
            className="rounded-lg bg-bg-card px-3 py-2"
            value={reviewIndex}
            onChange={(event) => setReviewIndex(Number(event.target.value))}
          >
            {options.map(({ q, index, status }) => (
              <option key={q.id} value={index}>
                第 {index + 1} 题 · {status === 'blank' ? '未答' : status === 'correct' ? '答对' : '答错'}
              </option>
            ))}
          </select>
          <QuestionCard
            key={reviewIndex}
            question={questions[reviewIndex]}
            index={reviewIndex}
            total={questions.length}
            userAnswer={record.answers[questions[reviewIndex].id] || []}
            onAnswer={() => {}}
            showResult
          />
        </div>
      </details>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="secondary" onClick={() => navigate('/')}>
          <Home size={16} />
          返回首页
        </Button>
        <Button variant="outline" onClick={() => navigate('/wrong')}>
          <BookOpen size={16} />
          查看错题
        </Button>
        <Button variant="primary" onClick={onRetry}>
          <RotateCcw size={16} />
          再考一次
        </Button>
      </div>
    </div>
  );
}

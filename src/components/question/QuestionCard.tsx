import { useState, useEffect } from 'react';
import { Star, Hash, FileText } from 'lucide-react';
import { Question } from '../../types';
import OptionItem from './OptionItem';
import AnalysisPanel from './AnalysisPanel';
import Badge from '../common/Badge';
import { getNote, saveNote } from '../../services/storage';
import { isAnswerCorrect } from '../../services/examService';

interface QuestionCardProps {
  question: Question;
  index: number;
  total: number;
  userAnswer: string[];
  onAnswer: (questionId: string, answer: string[]) => void;
  showResult?: boolean;
  referenceOnly?: boolean;
  isFavorited?: boolean;
  onToggleFavorite?: (questionId: string) => void;
  mode?: 'exam' | 'practice';
}

export default function QuestionCard({
  question,
  index,
  total,
  userAnswer,
  onAnswer,
  showResult = false,
  referenceOnly = false,
  isFavorited = false,
  onToggleFavorite,
  mode = 'practice',
}: QuestionCardProps) {
  const isMultiple = question.type === 'multiple';
  const isCorrect = showResult && isAnswerCorrect(userAnswer, question.answer, question.type);
  const [noteText, setNoteText] = useState(() => getNote(question.id));
  // Keep questions inside quoted customer speech with the scenario.
  const parts = question.stem.match(/^(.+(?:[。！？]”|。))([^。！？]+？)$/u);
  const prompt = parts?.[2] ?? question.stem;

  useEffect(() => {
    setNoteText(getNote(question.id));
  }, [question.id]);

  function handleNoteBlur() {
    saveNote(question.id, noteText);
  }

  function handleOptionClick(label: string) {
    if (showResult) return;

    if (isMultiple) {
      // 多选：切换选中状态
      const newAnswer = userAnswer.includes(label)
        ? userAnswer.filter(a => a !== label)
        : [...userAnswer, label];
      onAnswer(question.id, newAnswer);
    } else {
      // 单选：直接选中
      onAnswer(question.id, [label]);
    }
  }

  function getOptionState(label: string): 'default' | 'correct' | 'wrong' | 'missed' {
    if (!showResult) return 'default';

    const isInCorrectAnswer = question.answer.includes(label);
    const isSelected = userAnswer.includes(label);

    if (isInCorrectAnswer && isSelected) return 'correct';
    if (!isInCorrectAnswer && isSelected) return 'wrong';
    if (isInCorrectAnswer && !isSelected) return 'missed';
    return 'default';
  }

  function optionFeedback(label: string) {
    if (isMultiple && !referenceOnly && userAnswer.length > 0) {
      const state = getOptionState(label);
      if (state === 'missed') return <span className="text-warning">漏选 {label}：</span>;
      if (state === 'wrong') return <span className="text-danger">错选 {label}：</span>;
    }
    const expected = question.answer.includes(label);
    return (
      <span className={expected ? 'text-success' : 'text-text-secondary'}>
        {expected ? '应选' : '不选'} {label}：
      </span>
    );
  }

  return (
    <div className="card-glow rounded-2xl bg-bg-secondary p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="flex items-center gap-1 text-xs text-text-secondary">
            <Hash size={12} />
            {index + 1}/{total}
          </span>
          <Badge variant={isMultiple ? 'warning' : 'info'} size="md">
            {isMultiple ? '多选' : '单选'}
          </Badge>
          {isMultiple && !showResult && (
            <span className="text-xs text-text-secondary">错选、漏选均不得分</span>
          )}
        </div>

        {onToggleFavorite && (
          <button
            aria-label={isFavorited ? "取消收藏" : "收藏题目"}
            aria-pressed={isFavorited}
            onClick={() => onToggleFavorite(question.id)}
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
              isFavorited
                ? 'text-warning bg-warning/10'
                : 'text-text-muted hover:text-warning hover:bg-warning/5'
            }`}
          >
            <Star size={16} fill={isFavorited ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      {/* Stem */}
      <div className="mb-5 space-y-2 text-text-primary">
        {parts && <p className="text-base leading-7">{parts[1]}</p>}
        <p className="text-[17px] font-semibold leading-7">{prompt}</p>
      </div>

      {showResult && (
        <AnalysisPanel
          correctAnswer={question.answer}
          userAnswer={userAnswer}
          isCorrect={isCorrect}
          referenceOnly={referenceOnly}
          subChapter={question.subChapter}
          analysis={question.analysis}
          tags={question.tags}
          wikiUrl={question.wikiUrl}
        />
      )}

      {/* Options */}
      <div className="space-y-2.5">
        {question.options.map((opt) => (
          <div key={opt.label}>
            <OptionItem
              label={opt.label}
              text={opt.text}
              selected={userAnswer.includes(opt.label)}
              state={getOptionState(opt.label)}
              disabled={showResult}
              isMultiple={isMultiple}
              onClick={() => handleOptionClick(opt.label)}
            />
            {showResult && opt.reason && (
              <p className="mt-1.5 mb-4 px-2 sm:px-4 text-sm leading-6 text-text-primary">
                {optionFeedback(opt.label)}
                {opt.reason}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Note section */}
      <div className="mt-4 rounded-xl bg-bg-card/50 border border-white/5 p-4">
        <div className="flex items-center gap-2 mb-2">
          <FileText size={14} className="text-warning" />
          <span className="text-xs font-semibold text-warning">我的备注</span>
        </div>
        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          onBlur={handleNoteBlur}
          aria-label="我的备注"
          placeholder="在此输入备注内容..."
          className="w-full min-h-[60px] px-3 py-2 rounded-lg bg-bg-primary border border-white/10 text-sm text-text-primary placeholder-text-muted resize-y focus:outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-all"
        />
      </div>
    </div>
  );
}

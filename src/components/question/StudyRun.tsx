import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import QuestionCard from './QuestionCard';
import Button from '../common/Button';
import ProgressBar from '../common/ProgressBar';
import usePractice from '../../hooks/usePractice';
import { displayQuestion, Round } from '../../services/practiceSession';
import { getField } from '../../services/storage';

export default function StudyRun({ round }: { round: Round }) {
  const p = usePractice('practice', round);
  const [summary, setSummary] = useState(
    () => p.questions.length > 1 && p.stats.answered === p.questions.length,
  );
  const [nav, setNav] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const count = p.questions.length;
  const q = p.currentQuestion;
  const complete = count > 0 && p.stats.answered === count;
  const last = p.currentIndex === count - 1;
  const firstOpen = p.questions.findIndex((item) => !p.submittedIds.has(item.id));
  const missed = new Set(p.missed.map((item) => item.id));
  const back = round.back || '/practice';
  const view = q && displayQuestion(q, p.userAnswer, p.seed);
  function jump(i: number) {
    setNav(false);
    setSummary(false);
    p.goTo(i);
  }
  function onward() {
    if (!last) jump(p.currentIndex + 1);
    else if (complete) {
      p.cancel();
      setSummary(true);
    } else if (firstOpen !== -1) jump(firstOpen);
  }
  function repeat(errorsOnly: boolean) {
    p.setQuestions(errorsOnly ? p.missed : round.questions, true, errorsOnly);
    setSummary(false);
    setNav(false);
  }
  function submit() {
    p.submitAnswer();
    setNav(false);
  }
  useEffect(() => {
    window.scrollTo({ top: 0 });
    area.current?.focus({ preventScroll: true });
  }, [q?.id, summary, p.seed]);
  useEffect(() => {
    if (!p.isSubmitted || summary) return;
    const feedback = area.current?.querySelector('[data-feedback]');
    if (
      feedback &&
      (feedback.getBoundingClientRect().top < 62 ||
        feedback.getBoundingClientRect().bottom > window.innerHeight - 88)
    ) {
      feedback.scrollIntoView({ block: 'start' });
    }
  }, [p.isSubmitted, summary, q?.id]);
  useEffect(() => {
    if (!q || summary) return;
    function key(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        event.repeat ||
        event.isComposing ||
        target.closest('input,textarea,select,[contenteditable=true],dialog,[role=dialog]') ||
        document.querySelector('dialog[open],[aria-modal=true]')
      )
        return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        jump(p.currentIndex - 1);
        return;
      }
      if (event.key === 'ArrowRight' && p.isSubmitted) {
        event.preventDefault();
        onward();
        return;
      }
      if (event.key === 'Enter' && !target.closest('button,a,summary')) {
        event.preventDefault();
        if (p.isSubmitted) onward();
        else if (p.userAnswer.length) submit();
        return;
      }
      if (p.isSubmitted || !/^[a-eA-E1-5]$/.test(event.key)) return;
      const i = /\d/.test(event.key) ? Number(event.key) - 1 : event.key.toUpperCase().charCodeAt(0) - 65;
      const label = view.question.options[i]?.label;
      if (!label) return;
      event.preventDefault();
      const a = view.answers;
      p.answerQuestion(
        view.toOriginal(
          q.type === 'single' ? [label] : a.includes(label) ? a.filter((l) => l !== label) : [...a, label],
        ),
      );
      area.current?.focus({ preventScroll: true });
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  if (!q)
    return (
      <div className="panel">
        本组暂无可练题目。
        <Link className="text-primary-light" to={back}>
          返回选择
        </Link>
      </div>
    );
  const title = round.title + (p.retry ? ' · 错题重练' : '');
  return (
    <div ref={area} tabIndex={-1} className="mx-auto max-w-3xl outline-none study-run">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <Link
          className="inline-flex gap-1.5 items-center text-text-secondary hover:text-primary-light text-sm min-h-10"
          to={back}
        >
          <ArrowLeft size={16} />
          返回目录
        </Link>
        <span className="text-sm text-text-secondary">{title}</span>
      </div>
      {p.warning && (
        <p role="alert" className="mb-3 text-warning">
          {p.warning}
        </p>
      )}
      {summary && complete ? (
        <section className="panel space-y-5">
          <h1 className="text-2xl font-bold">本轮总结</h1>
          <p className="text-text-secondary">
            共 {count} 题，答对 <strong className="text-success">{p.stats.correct}</strong> 题，正确率{' '}
            {Math.round((p.stats.correct / count) * 100)}%。
          </p>
          {p.missed.length ? (
            <div>
              <h2 className="text-base mb-2 font-semibold">复习这 {p.missed.length} 道题</h2>
              {p.missed.map((item) => (
                <button key={item.id} className="list-row" onClick={() => jump(p.questions.indexOf(item))}>
                  <span>
                    第 {p.questions.indexOf(item) + 1} 题 · {item.focus || item.tags[0]}
                  </span>
                  <ChevronRight size={18} />
                </button>
              ))}
            </div>
          ) : (
            <p className="text-success">本轮全部答对。换一个场景，试试还能否说出理由。</p>
          )}
          <div className="flex flex-wrap gap-3">
            {!!p.missed.length && (
              <Button onClick={() => repeat(true)}>
                <RotateCcw size={16} />
                只重练错题
              </Button>
            )}
            <Button variant="outline" onClick={() => repeat(false)}>
              <Shuffle size={16} />
              换序重练整组
            </Button>
            <Button variant="secondary" onClick={() => jump(0)}>
              回看解析
            </Button>
          </div>
          <Link className="inline-flex items-center gap-2 text-primary-light" to={round.next?.path || back}>
            {round.next?.label || '选择下一组'}
            <ArrowRight size={16} />
          </Link>
        </section>
      ) : (
        <>
          <div className="mb-4">
            <div className="flex items-center justify-between flex-wrap gap-1 pb-2 text-sm text-text-secondary">
              <span>
                已答 {p.stats.answered}/{count} · 答对 {p.stats.correct}
              </span>
              <button
                type="button"
                className="inline-flex gap-1.5 items-center text-primary-light min-h-9"
                aria-expanded={nav}
                onClick={() => {
                  p.cancel();
                  setNav(!nav);
                }}
              >
                <Grid2x2 size={16} />
                {nav ? '收起题号' : '题号导航'}
              </button>
            </div>
            <ProgressBar value={p.stats.answered} max={count} size="sm" color="cyan" />
            {nav && (
              <div className="panel mt-2">
                <div
                  role="group"
                  aria-label="题目导航"
                  className="flex flex-wrap gap-1.5 overflow-auto max-h-52"
                >
                  {p.questions.map((item, i) => (
                    <button
                      type="button"
                      key={item.id}
                      aria-current={p.currentIndex === i ? 'step' : undefined}
                      aria-label={`第 ${i + 1} 题，${!p.submittedIds.has(item.id) ? '未答' : missed.has(item.id) ? '答错' : '答对'}`}
                      className={`h-10 min-w-10 px-1 border rounded-lg text-sm ${p.currentIndex === i ? 'border-primary-light' : 'border-white/10'} ${missed.has(item.id) ? 'text-danger bg-danger/10' : p.submittedIds.has(item.id) ? 'text-success bg-success/10' : 'text-text-secondary'}`}
                      onClick={() => jump(i)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  {firstOpen >= 0 ? (
                    <Button variant="outline" onClick={() => jump(firstOpen)}>
                      跳到未答题
                    </Button>
                  ) : (
                    <Button
                      onClick={() => {
                        setNav(false);
                        setSummary(true);
                      }}
                    >
                      查看本轮总结
                    </Button>
                  )}
                  <Button variant="ghost" onClick={() => repeat(false)}>
                    换序重练整组
                  </Button>
                </div>
              </div>
            )}
          </div>
          <QuestionCard
            key={q.id}
            question={view.question}
            index={p.currentIndex}
            total={count}
            userAnswer={view.answers}
            onAnswer={(_, answers) => p.answerQuestion(view.toOriginal(answers))}
            showResult={p.isSubmitted}
            isFavorited={p.favorites.has(q.id)}
            onToggleFavorite={p.toggleFavorite}
          />
          <div className="study-actions">
            <Button variant="ghost" onClick={() => jump(p.currentIndex - 1)} disabled={!p.currentIndex}>
              <ChevronLeft size={16} />
              上一题
            </Button>
            {!p.isSubmitted && !last && (
              <Button variant="ghost" onClick={onward}>
                暂跳
              </Button>
            )}
            {p.isSubmitted ? (
              <Button onClick={onward}>
                {!last ? '下一题' : complete ? '查看本轮总结' : '补答漏题'}
                <ChevronRight size={16} />
              </Button>
            ) : (
              <Button onClick={submit} disabled={!p.userAnswer.length}>
                <Check size={16} />
                提交答案
              </Button>
            )}
          </div>
          <div className="text-sm text-text-secondary mt-2 flex flex-wrap gap-x-4 gap-y-2 items-center">
            <span>{p.seed ? '选项已换序 · ' : ''}进度保存在本机</span>
            {getField('autoAdvanceOnCorrect') && <span>答对后 1 秒自动翻页</span>}
            <span className="hidden lg:inline">按字母选择，回车提交，方向键翻页</span>
            {complete && !last && (
              <Button
                variant="outline"
                onClick={() => {
                  p.cancel();
                  setSummary(true);
                }}
              >
                查看本轮总结
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

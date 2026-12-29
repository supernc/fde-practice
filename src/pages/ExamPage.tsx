import { useState, useEffect } from 'react';
import { getAllQuestions } from '../data';
import useExam from '../hooks/useExam';
import QuestionCard from '../components/question/QuestionCard';
import QuestionNav from '../components/question/QuestionNav';
import ExamToolbar from '../components/exam/ExamToolbar';
import ExamResult from '../components/exam/ExamResult';
import Button from '../components/common/Button';
import { ConfirmModal } from '../components/common/Modal';
import { useSearchParams } from 'react-router-dom';
import { Clock, Target, FileText } from 'lucide-react';
import { toggleFavorite, getFavorites, getExamHistory } from '../services/storage';
import { getExamPool } from '../services/questionService';
import { durationFor, paperMode, PAPER_NAMES, PaperMode, sizeFor } from '../data/exam';

export default function ExamPage() {
  const {
    state,
    examResult,
    currentQuestion,
    answeredCount,
    startExam,
    answerQuestion,
    toggleMark,
    goToQuestion,
    goNext,
    goPrev,
    submitExam,
    retryExam,
  } = useExam();

  const [showConfirm, setShowConfirm] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(getFavorites());

  const [params] = useSearchParams();
  const [paper, choose] = useState<PaperMode>(() => paperMode(params.get('paper')));
  const isFull = paper === 'full';
  const descriptions: Record<PaperMode, string> = {
    full: `从 ${getExamPool().length} 道候选题按正式考试十章权重抽取，优先避开最近三张全卷。`,
    quick: '每章 1 道单选。多选来自 5 个不同章节，与上次随机短卷轮换，连续两次覆盖十章。',
    history: '抽取 15 道历史模拟题对应的原创变式。题量与时间参考腾讯云公开说明，练习不消耗官方次数。',
    dec: '聚焦职责交接、产品选型、成员权限和复用成本。与 12 月专项共用题号，交卷后统一看解析。',
  };
  const [review, setReview] = useState('');
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [state.currentIndex, state.status, review]);
  const history = (state.status === 'idle' ? getExamHistory() : [])
    .slice()
    .reverse()
    .filter((r) => Number.isFinite(r.startTime) && Array.isArray(r.questionIds) && r.questionIds.length > 0);
  const prior = history.find((r) => r.id === review);
  if (prior && state.status === 'idle') {
    const byId = new Map(getAllQuestions().map((q) => [q.id, q]));
    const list = prior.questionIds!.flatMap((id) => byId.get(id) || []);
    return (
      <div className="max-w-3xl mx-auto">
        <Button variant="outline" className="mb-4" onClick={() => setReview('')}>
          返回考试记录
        </Button>
        {list.length === prior.totalQuestions ? (
          <ExamResult
            record={prior}
            questions={list}
            onRetry={() => {
              setReview('');
              startExam(paperMode(prior.paper));
            }}
          />
        ) : (
          <p>本卷含已停用题目，仍保留原成绩和答题记录。</p>
        )}
      </div>
    );
  }
  const handleToggleFavorite = (qId: string) => {
    toggleFavorite(qId);
    setFavorites(getFavorites());
  };

  // 考试前 - 须知页面
  if (state.status === 'idle' || state.status === 'preparing') {
    return (
      <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
        <div className="card-glow rounded-2xl bg-bg-secondary p-4 sm:p-8 text-center">
          <h1 className="text-2xl font-bold mb-2">FDE 模拟考试</h1>
          <div role="group" aria-label="选择试卷" className="grid grid-cols-2 gap-2 text-sm mt-5">
            {(Object.keys(PAPER_NAMES) as PaperMode[]).map((key) => (
              <button
                className={`rounded-lg border px-2 py-3 ${paper === key ? 'bg-primary/15 border-primary-light text-primary-light' : 'border-white/10 text-text-secondary'}`}
                key={key}
                aria-pressed={paper === key}
                onClick={() => choose(key)}
              >
                {PAPER_NAMES[key]}
              </button>
            ))}
          </div>
          <p className="text-text-secondary leading-6 text-left text-sm my-4" aria-live="polite">
            {descriptions[paper]}
          </p>
          <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-5">
            <div className="bg-bg-card rounded-xl py-4">
              <FileText size={18} className="text-primary-light mx-auto mb-2" />
              <strong>{sizeFor(paper)} 题</strong>
              <div className="text-xs mt-2 text-text-secondary">
                {isFull ? '40 单选 + 20 多选' : '10 单选 + 5 多选'}
              </div>
            </div>
            <div className="bg-bg-card rounded-xl py-4">
              <Clock size={18} className="text-primary-cyan mx-auto mb-2" />
              <strong>{durationFor(paper) / 60} 分钟</strong>
              <div className="text-xs mt-2 text-text-secondary">倒计时</div>
            </div>
            <div className="bg-bg-card rounded-xl py-4">
              <Target size={18} className="text-success mx-auto mb-2" />
              <strong>70 / 100</strong>
              <div className="text-xs mt-2 text-text-secondary">通过分数</div>
            </div>
          </div>
          <div className="space-y-2 text-left text-sm text-text-secondary leading-6 mb-5">
            <p>
              {isFull
                ? '单选每题 1.5 分，多选每题 2 分。'
                : '本站短卷按全卷比例换算，单选每题 6 分，多选每题 8 分。'}
              多选错选、漏选均不得分。
            </p>
            <p>可标记题目，当前标签页刷新可续考。离开仍计时，到时自动交卷，交卷后统一批改。</p>
            {!isFull && (
              <p>
                短卷单独保存，不计入全卷最高分与趋势。
                <a
                  href="https://cloud.tencent.com/edu/learning/exam-detail?examConfigId=5054802302208"
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary-light"
                >
                  核对官方模拟说明 ↗
                </a>
              </p>
            )}
          </div>
          <Button variant="primary" size="lg" onClick={() => startExam(paper)} className="w-full">
            {isFull ? '开始考试' : '开始短卷'}
          </Button>
        </div>
        {history.length > 0 && (
          <section className="panel">
            <h2 className="section-title">历次模考</h2>
            <p className="text-sm text-text-secondary mt-2">
              点开记录可按题号复盘，更新过的题目按当前题面展示，原成绩不变。
            </p>
            {history.map((r) => (
              <button className="list-row" key={r.id} onClick={() => setReview(r.id)}>
                <span>
                  {PAPER_NAMES[paperMode(r.paper)]} · {new Date(r.startTime).toLocaleString('zh-CN')}
                  <small>
                    {r.correctCount}/{r.totalQuestions} 题正确
                  </small>
                </span>
                <span>{r.score} 分 · 复盘 →</span>
              </button>
            ))}
          </section>
        )}
      </div>
    );
  }

  // 考试结束 - 结果页面
  if (state.status === 'submitted' && examResult) {
    return <ExamResult record={examResult} questions={state.questions} onRetry={retryExam} />;
  }

  // 考试进行中
  if (!currentQuestion) return null;

  const answeredMap: Record<number, boolean> = {};
  state.questions.forEach((q, i) => {
    answeredMap[i] = !!(state.answers[q.id] && state.answers[q.id].length > 0);
  });

  return (
    <div className="animate-fade-in">
      <ExamToolbar
        currentIndex={state.currentIndex}
        total={state.questions.length}
        answeredCount={answeredCount}
        deadline={(state.startTime ?? Date.now()) + durationFor(state.paper) * 1000}
        isMarked={state.markedQuestions.has(state.currentIndex)}
        onPrev={goPrev}
        onNext={goNext}
        onMark={toggleMark}
        onSubmit={() => setShowConfirm(true)}
        onTimeUp={() => {
          setShowConfirm(false);
          submitExam();
        }}
      />

      <div className="max-w-4xl mx-auto mt-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_200px] gap-4 lg:gap-6">
        <QuestionCard
          question={currentQuestion}
          index={state.currentIndex}
          total={state.questions.length}
          userAnswer={state.answers[currentQuestion.id] || []}
          onAnswer={answerQuestion}
          showResult={false}
          isFavorited={favorites.has(currentQuestion.id)}
          onToggleFavorite={handleToggleFavorite}
          mode="exam"
        />

        <div className="card-glow rounded-xl bg-bg-secondary p-4 h-fit lg:sticky lg:top-40">
          <h2 className="text-sm font-semibold text-text-secondary mb-3">答题卡</h2>
          <QuestionNav
            total={state.questions.length}
            currentIndex={state.currentIndex}
            answeredMap={answeredMap}
            markedSet={state.markedQuestions}
            onNavigate={goToQuestion}
            compact
          />
          <div className="mt-3 pt-3 border-t border-white/5 flex items-center gap-3 text-xs text-text-muted">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-primary/15" /> 已答
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-warning/20" /> 标记
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-bg-card" /> 未答
            </span>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={() => {
          setShowConfirm(false);
          submitExam();
        }}
        title="确认交卷"
        message={`你已完成 ${answeredCount}/${state.questions.length} 题。${answeredCount < state.questions.length ? `还有 ${state.questions.length - answeredCount} 题未作答。` : ''} 确定要交卷吗？`}
        confirmText="确认交卷"
        variant="primary"
      />
    </div>
  );
}

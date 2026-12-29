import { useState, useCallback, useEffect, useRef } from 'react';
import {
  loadRandomSession,
  saveRandomSession,
  restoreRound,
  saveRound,
  Round,
  RandomSession,
} from '../services/practiceSession';
import { Question } from '../types';
import { isAnswerCorrect } from '../services/examService';
import { recordAnswerResult, getField, toggleFavorite as toggleFav, getFavorites } from '../services/storage';

function fresh(questions: Question[], replay = false, retry = false): RandomSession {
  return {
    questions,
    currentIndex: 0,
    submitted: [],
    answers: {},
    retry,
    seed: replay ? Math.floor(Math.random() * 2147483646) + 1 : 0,
  };
}

export default function usePractice(mode: 'practice' | 'random' = 'practice', round?: Round) {
  const [session, setSession] = useState<RandomSession>(
    () =>
      (round ? restoreRound(round) : mode === 'random' ? loadRandomSession() : null) ||
      fresh(round?.questions || []),
  );
  const { questions, currentIndex, answers, submitted } = session;
  const [favorites, setFavorites] = useState(getFavorites);
  const [warning, setWarning] = useState('');
  const advanceTimer = useRef<number | null>(null);
  const cancel = useCallback(() => {
    if (advanceTimer.current !== null) window.clearTimeout(advanceTimer.current);
    advanceTimer.current = null;
  }, []);
  // Reading an explanation, scrolling or typing a note takes priority over the one-second timer.
  useEffect(() => {
    const stop = () => cancel();
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'focusin'];
    for (const event of events) window.addEventListener(event, stop, { capture: true, passive: true });
    return () => {
      for (const event of events) window.removeEventListener(event, stop, true);
      cancel();
    };
  }, [cancel]);
  useEffect(() => {
    try {
      if (round) saveRound(round, session);
      else if (mode === 'random') saveRandomSession(session);
      setWarning('');
    } catch {
      setWarning('浏览器存储空间不足，本轮位置未保存。请先导出学习记录。');
    }
  }, [session, mode, round]);

  const currentQuestion = questions[currentIndex];
  const userAnswer = answers[currentQuestion?.id] || [];
  const submittedIds = new Set(submitted);
  const isSubmitted = !!currentQuestion && submittedIds.has(currentQuestion.id);
  const correct = (q: Question) => isAnswerCorrect(answers[q.id] || [], q.answer, q.type);
  const missed = questions.filter((q) => submittedIds.has(q.id) && !correct(q));
  const stats = { answered: submitted.length, correct: submitted.length - missed.length };
  const submittedRef = useRef(new Set(submitted));
  const setQuestions = useCallback(
    (qs: Question[], replay = false, retry = false) => {
      cancel();
      submittedRef.current.clear();
      setSession(fresh(qs, replay, retry));
    },
    [cancel],
  );

  function answerQuestion(answer: string[]) {
    if (!currentQuestion || submittedRef.current.has(currentQuestion.id)) return;
    setSession((s) => ({ ...s, answers: { ...s.answers, [currentQuestion.id]: answer } }));
  }
  function submitAnswer() {
    if (!currentQuestion || !userAnswer.length || submittedRef.current.has(currentQuestion.id)) return false;
    const isCorrect = correct(currentQuestion);
    try {
      recordAnswerResult({
        questionId: currentQuestion.id,
        userAnswer,
        isCorrect,
        timestamp: Date.now(),
        mode,
      });
    } catch {
      setWarning('本次答题未保存，请检查浏览器的本地存储后重试。');
      return false;
    }
    submittedRef.current.add(currentQuestion.id);
    setSession((s) => ({ ...s, submitted: [...s.submitted, currentQuestion.id] }));
    if (isCorrect && getField('autoAdvanceOnCorrect') && currentIndex < questions.length - 1) {
      cancel();
      advanceTimer.current = window.setTimeout(() => {
        setSession((s) => (s.currentIndex === currentIndex ? { ...s, currentIndex: currentIndex + 1 } : s));
        advanceTimer.current = null;
      }, 1000);
    }
    return isCorrect;
  }
  function goTo(index: number) {
    cancel();
    if (index >= 0 && index < questions.length) setSession((s) => ({ ...s, currentIndex: index }));
  }
  function toggleFavorite(id: string) {
    toggleFav(id);
    setFavorites(getFavorites());
  }
  return {
    questions,
    currentIndex,
    currentQuestion,
    userAnswer,
    isSubmitted,
    isCorrect: isSubmitted && correct(currentQuestion),
    stats,
    favorites,
    submittedIds,
    missed,
    warning,
    seed: session.seed,
    retry: session.retry,
    cancel,
    setQuestions,
    answerQuestion,
    submitAnswer,
    goTo,
    goNext: () => goTo(currentIndex + 1),
    goPrev: () => goTo(currentIndex - 1),
    toggleFavorite,
    reset: () => setQuestions([]),
  };
}

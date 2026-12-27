import { useCallback, useMemo, useState } from 'react';
import { clearQuizSession, loadQuizSession, saveQuizSession } from './quizStorage';

export function computeSummary(session) {
  const total = session.questions.length;
  let correct = 0;
  let wrong = 0;

  for (const q of session.questions) {
    const picked = session.answers[q.id];
    if (picked === undefined) continue;
    if (picked === q.correctAnswer) correct += 1;
    else wrong += 1;
  }

  const answered = correct + wrong;
  return { total, answered, correct, wrong };
}

export function useQuizEngine(username) {
  const [session, setSession] = useState(() => loadQuizSession(username));
  const [finishedSummary, setFinishedSummary] = useState(null);

  const startQuiz = useCallback((questions, durationSeconds) => {
    const now = Date.now();
    const nextSession = {
      questions,
      currentIndex: 0,
      answers: {},
      startedAt: now,
      deadlineAt: now + durationSeconds * 1000,
      durationSeconds,
      status: 'in_progress',
    };
    saveQuizSession(username, nextSession);
    setFinishedSummary(null);
    setSession(nextSession);
  }, [username]);

  const finishQuiz = useCallback((reason = 'completed') => {
    setSession((prev) => {
      if (!prev) return null;
      const summary = { ...computeSummary(prev), reason };
      setFinishedSummary(summary);
      clearQuizSession(username);
      return null;
    });
  }, [username]);

  const answerCurrentQuestion = useCallback((option) => {
    setSession((prev) => {
      if (!prev || prev.status !== 'in_progress') return prev;
      const currentQ = prev.questions[prev.currentIndex];
      if (!currentQ) return prev;

      const updatedAnswers = { ...prev.answers, [currentQ.id]: option };
      const isLast = prev.currentIndex >= prev.questions.length - 1;

      const nextSession = {
        ...prev,
        answers: updatedAnswers,
        currentIndex: isLast ? prev.currentIndex : prev.currentIndex + 1,
        status: isLast ? 'completed' : 'in_progress',
      };

      if (isLast) {
        const summary = { ...computeSummary(nextSession), reason: 'completed' };
        setFinishedSummary(summary);
        clearQuizSession(username);
        return null;
      }

      saveQuizSession(username, nextSession);
      return nextSession;
    });
  }, [username]);

  const discardSession = useCallback(() => {
    clearQuizSession(username);
    setSession(null);
    setFinishedSummary(null);
  }, [username]);

  const progress = useMemo(() => {
    if (!session) return { total: 0, answered: 0, currentIndex: 0 };
    return {
      total: session.questions.length,
      answered: Object.keys(session.answers).length,
      currentIndex: session.currentIndex,
    };
  }, [session]);

  return {
    session,
    progress,
    finishedSummary,
    startQuiz,
    answerCurrentQuestion,
    finishQuiz,
    discardSession,
  };
}
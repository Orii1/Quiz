import { useCallback, useEffect, useState } from 'react';
import { useCountdown } from '../../hooks/useCountdown';

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function QuizPage({ session, progress, onAnswer, onExpire }) {
  const [pickedOption, setPickedOption] = useState(null);

  const handleExpire = useCallback(() => {
    onExpire('timeout');
  }, [onExpire]);

  const remainingSec = useCountdown(session.deadlineAt, !pickedOption, handleExpire);
  const currentQuestion = session.questions[progress.currentIndex];
  const progressPct = Math.round((progress.answered / Math.max(1, progress.total)) * 100);

  const triggerAnswer = useCallback(
    (opt) => {
      if (pickedOption) return;
      setPickedOption(opt);
      setTimeout(() => {
        setPickedOption(null);
        onAnswer(opt);
      }, 220);
    },
    [pickedOption, onAnswer]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < currentQuestion.options.length) {
        triggerAnswer(currentQuestion.options[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQuestion, triggerAnswer]);

  return (
    <section className="card">
      <div className="quiz-top">
        <div className="badges">
          <span className="badge">
            Soal {progress.currentIndex + 1} / {progress.total}
          </span>
          <span className="badge">
            Dikerjakan: {progress.answered}
          </span>
          <span className="badge">{currentQuestion.category}</span>
        </div>
        <div className={`timer-pill ${remainingSec <= 15 ? 'danger' : ''}`}>
          {formatTime(remainingSec)}
        </div>
      </div>

      <div className="progress-track" aria-hidden="true">
        <div className="progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <h2 className="question-text">{currentQuestion.question}</h2>

      <div className="options-list">
        {currentQuestion.options.map((opt, idx) => {
          const isSelected = pickedOption === opt;
          return (
            <button
              key={opt}
              type="button"
              disabled={Boolean(pickedOption)}
              className={`option-item ${isSelected ? 'selected' : ''}`}
              onClick={() => triggerAnswer(opt)}
            >
              <span className="option-key">{idx + 1}</span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>

      <p className="muted" style={{ marginTop: 14, marginBottom: 0 }}>
        Tip: klik jawaban atau tekan tombol angka <strong>1–{currentQuestion.options.length}</strong> untuk langsung pindah soal.
      </p>
    </section>
  );
}
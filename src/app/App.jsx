import { useState } from 'react';
import { getCurrentUser, loginUser, logoutUser } from '../features/auth/authStorage';
import { CATEGORIES, fetchQuestions } from '../features/quiz/quizApi';
import { useQuizEngine } from '../features/quiz/useQuizEngine';
import { QuizPage } from '../features/quiz/QuizPage';
import { ResultPage } from '../features/quiz/ResultPage';
import '../styles/global.css';

export default function App() {
  const [user, setUser] = useState(() => getCurrentUser());
  const [usernameInput, setUsernameInput] = useState('');

  const [amount, setAmount] = useState(10);
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [type, setType] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const {
    session,
    progress,
    finishedSummary,
    startQuiz,
    answerCurrentQuestion,
    finishQuiz,
    discardSession,
  } = useQuizEngine(user?.username);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!usernameInput.trim()) return;
    const logged = loginUser(usernameInput);
    setUser(logged);
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
  };

  const handleStart = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const questions = await fetchQuestions({ amount, category, difficulty, type });
      startQuiz(questions, Math.max(10, Number(durationMinutes) * 60));
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <main className="container">
        <form className="card" onSubmit={handleLogin}>
          <h1>QuizForge Login</h1>
          <p className="muted">Masuk untuk menyimpan progres & resume kuis otomatis.</p>
          <input
            type="text"
            placeholder="Masukkan nama / username"
            value={usernameInput}
            onChange={(e) => setUsernameInput(e.target.value)}
            required
          />
          <button type="submit">Masuk</button>
        </form>
      </main>
    );
  }

  return (
    <main className="container">
      <header className="topbar">
        <span>Halo, <strong>{user.username}</strong></span>
        <button type="button" className="secondary" onClick={handleLogout}>Keluar</button>
      </header>

      {session ? (
        <QuizPage
          session={session}
          progress={progress}
          onAnswer={answerCurrentQuestion}
          onExpire={finishQuiz}
        />
      ) : finishedSummary ? (
        <ResultPage summary={finishedSummary} onRestart={discardSession} />
      ) : (
        <form className="card" onSubmit={handleStart}>
          <h1>Pengaturan Kuis</h1>

          <label>Jumlah Soal</label>
          <input type="number" min={1} max={50} value={amount} onChange={(e) => setAmount(e.target.value)} />

          <label>Kategori</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>

          <label>Tingkat Kesulitan</label>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="">Any</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <label>Tipe Soal</label>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Any</option>
            <option value="multiple">Multiple Choice</option>
            <option value="boolean">True / False</option>
          </select>

          <label>Durasi Timer (menit)</label>
          <input type="number" min={0.5} step={0.5} value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} />

          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={loading}>
            {loading ? 'Mengambil soal...' : 'Mulai Kuis'}
          </button>
        </form>
      )}
    </main>
  );
}
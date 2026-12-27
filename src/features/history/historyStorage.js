const historyKey = (username) => `quizforge_history_${username}`;

export function getQuizHistory(username) {
  if (!username) return [];
  try {
    const raw = localStorage.getItem(historyKey(username));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function appendQuizHistory(username, entry) {
  if (!username) return;
  const current = getQuizHistory(username);
  const next = [{ id: Date.now(), createdAt: new Date().toISOString(), ...entry }, ...current].slice(0, 10);
  localStorage.setItem(historyKey(username), JSON.stringify(next));
}
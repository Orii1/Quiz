const sessionKey = (username) => `quizforge_session_${username}`;

export function loadQuizSession(username) {
  if (!username) return null;
  try {
    const raw = localStorage.getItem(sessionKey(username));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveQuizSession(username, session) {
  if (!username) return;
  localStorage.setItem(sessionKey(username), JSON.stringify(session));
}

export function clearQuizSession(username) {
  if (!username) return;
  localStorage.removeItem(sessionKey(username));
}
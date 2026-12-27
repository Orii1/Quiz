const AUTH_KEY = 'quizforge_user_v1';

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function loginUser(username) {
  const trimmed = username.trim();
  const user = {
    username: trimmed,
    loggedInAt: new Date().toISOString(),
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  return user;
}

export function logoutUser() {
  localStorage.removeItem(AUTH_KEY);
}
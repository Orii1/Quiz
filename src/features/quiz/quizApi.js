import { decodeHtml, shuffleArray } from '../../utils/decodeHtml';

export const CATEGORIES = [
  { id: '', label: 'Any Category' },
  { id: '9', label: 'General Knowledge' },
  { id: '18', label: 'Science: Computers' },
  { id: '17', label: 'Science & Nature' },
  { id: '21', label: 'Sports' },
  { id: '23', label: 'History' },
];

export async function fetchQuestions({ amount = 10, category = '', difficulty = '', type = '' }) {
  const params = new URLSearchParams({ amount: String(amount) });
  if (category) params.set('category', category);
  if (difficulty) params.set('difficulty', difficulty);
  if (type) params.set('type', type);

  const res = await fetch(`https://opentdb.com/api.php?${params.toString()}`);
  if (!res.ok) {
    throw new Error('Gagal mengambil soal dari OpenTDB.');
  }

  const data = await res.json();
  if (data.response_code !== 0 || !Array.isArray(data.results)) {
    throw new Error('Kombinasi filter soal tidak tersedia. Coba kurangi jumlah atau ubah kategori.');
  }

  return data.results.map((item, idx) => {
    const correct = decodeHtml(item.correct_answer);
    const incorrect = item.incorrect_answers.map(decodeHtml);
    const options = shuffleArray([correct, ...incorrect]);

    return {
      id: `q-${idx}-${Date.now()}`,
      category: decodeHtml(item.category),
      type: item.type,
      difficulty: item.difficulty,
      question: decodeHtml(item.question),
      correctAnswer: correct,
      options,
    };
  });
}
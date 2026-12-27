export function ResultPage({ summary, history = [], onRestart }) {
  const accuracy = summary.total > 0
    ? Math.round((summary.correct / summary.total) * 100)
    : 0;

  return (
    <section className="card">
      <h2>Hasil Kuis</h2>
      <p className="muted">
        {summary.reason === 'timeout'
          ? 'Waktu habis — sesi kuis ditutup otomatis.'
          : 'Kuis selesai. Akurasi kamu tercatat di riwayat lokal.'}
      </p>

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Soal</span>
          <strong>{summary.total}</strong>
        </div>
        <div className="stat-card">
          <span>Jumlah Jawab</span>
          <strong>{summary.answered}</strong>
        </div>
        <div className="stat-card">
          <span>Benar</span>
          <strong style={{ color: 'var(--success)' }}>{summary.correct}</strong>
        </div>
        <div className="stat-card">
          <span>Salah</span>
          <strong style={{ color: 'var(--danger)' }}>{summary.wrong}</strong>
        </div>
      </div>

      <p className="muted">Akurasi: <strong>{accuracy}%</strong></p>

      <button type="button" className="primary" onClick={onRestart}>
        Mulai Kuis Baru
      </button>

      {history.length > 0 && (
        <div className="history-list">
          <h3 style={{ margin: '8px 0 2px', fontSize: '1rem' }}>Riwayat Terakhir</h3>
          {history.slice(0, 5).map((item) => (
            <div key={item.id} className="history-row">
              <span>
                Benar <strong>{item.correct}</strong> / {item.total} ({item.reason === 'timeout' ? 'Timeout' : 'Selesai'})
              </span>
              <span className="muted" style={{ margin: 0 }}>
                {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
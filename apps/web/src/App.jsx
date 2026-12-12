import { useEffect, useState } from 'react';

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Помилка сервера: HTTP ${response.status}`);
  }
  return response.json();
}

export default function App() {
  const [authors, setAuthors] = useState([]);
  const [books, setBooks] = useState([]);
  const [filters, setFilters] = useState({
    q: '',
    author: '',
    yearFrom: '',
    yearTo: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [authorsError, setAuthorsError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetchJson(`${apiUrl}/authors`, controller.signal)
      .then(setAuthors)
      .catch((cause) => {
        if (cause.name !== 'AbortError') {
          setAuthorsError(cause.message);
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(filters)) {
        if (value.trim()) {
          params.set(key, value.trim());
        }
      }

      setLoading(true);
      setError('');
      fetchJson(`${apiUrl}/books?${params.toString()}`, controller.signal)
        .then((result) => setBooks(result.items))
        .catch((cause) => {
          if (cause.name !== 'AbortError') {
            setError(cause.message);
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setLoading(false);
          }
        });
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [filters]);

  function updateFilter(event) {
    setFilters((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function clearFilters() {
    setFilters({ q: '', author: '', yearFrom: '', yearTo: '' });
  }

  return (
    <main className="page-shell">
      <header className="masthead">
        <a className="brand" href="/" aria-label="BookLibrary — головна">
          <span className="brand-mark" aria-hidden="true">B</span>
          <span>book<span className="brand-light">library</span></span>
        </a>
        <span className="edition">ВАША ДОМАШНЯ БІБЛІОТЕКА</span>
      </header>

      <section className="intro">
        <p className="eyebrow">КОЛЕКЦІЯ КНИГ</p>
        <h1>Знайдіть наступну<br /><em>улюблену історію.</em></h1>
        <p className="intro-copy">
          Переглядайте каталог і знаходьте книги за назвою, автором або роком видання.
        </p>
      </section>

      <section className="catalog" aria-label="Каталог книг">
        <form className="filters" onSubmit={(event) => event.preventDefault()}>
          <label className="search-field">
            <span className="field-label">ПОШУК</span>
            <span className="search-control">
              <span className="search-icon" aria-hidden="true">⌕</span>
              <input
                name="q"
                value={filters.q}
                onChange={updateFilter}
                placeholder="Назва книги або автор"
                autoComplete="off"
              />
            </span>
          </label>

          <label className="author-field">
            <span className="field-label">АВТОР</span>
            <select name="author" value={filters.author} onChange={updateFilter}>
              <option value="">Усі автори</option>
              {authors.map((author) => (
                <option key={author.id} value={author.id}>{author.name}</option>
              ))}
            </select>
          </label>

          <fieldset className="year-field">
            <legend className="field-label">РІК ВИДАННЯ</legend>
            <div className="year-inputs">
              <input
                name="yearFrom"
                type="number"
                min="1450"
                max="2026"
                value={filters.yearFrom}
                onChange={updateFilter}
                placeholder="Від"
                aria-label="Рік видання від"
              />
              <span aria-hidden="true">—</span>
              <input
                name="yearTo"
                type="number"
                min="1450"
                max="2026"
                value={filters.yearTo}
                onChange={updateFilter}
                placeholder="До"
                aria-label="Рік видання до"
              />
            </div>
          </fieldset>

          <button className="clear-button" type="button" onClick={clearFilters}>
            Скинути
          </button>
        </form>

        <div className="results-heading">
          <h2>Книги <span>({books.length})</span></h2>
          {loading && <span className="status">Оновлення…</span>}
        </div>

        {error || authorsError ? (
          <div className="message error-message" role="alert">
            <strong>Не вдалося завантажити каталог.</strong>
            <span>{error || authorsError}. Перевірте, чи запущено API.</span>
          </div>
        ) : !loading && books.length === 0 ? (
          <div className="message empty-message">
            За цими фільтрами книг не знайдено. Спробуйте змінити запит.
          </div>
        ) : (
          <div className="book-grid" aria-live="polite">
            {books.map((book) => (
              <article className="book-card" key={book.id}>
                <div className="card-topline">
                  <span className="book-label">КНИГА {String(book.id).padStart(3, '0')}</span>
                  <span className="book-year">{book.publishedYear}</span>
                </div>
                <h3>{book.title}</h3>
                <p className="book-author">{book.author.name}</p>
                <p className="book-description">
                  {book.description || 'Опис цієї книги ще не додано.'}
                </p>
                <div className="card-footer">
                  <span>{book.pages} сторінок</span>
                  {book.author.country && <span>{book.author.country}</span>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="page-footer">
        <span>BOOKLIBRARY</span>
        <span>Кожна книга — новий світ.</span>
      </footer>
    </main>
  );
}

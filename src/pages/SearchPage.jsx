import { useEffect, useState } from 'react';
import MovieCard from '../components/MovieCard';
import { searchMovies } from '../omdb';
import YearFilter from '../components/YearFilter';
import { matchesYears, toYear } from '../years';

const DEBOUNCE_MS = 500; // пауза после ввода перед автопоиском
const MIN_AUTO_LENGTH = 3; // автопоиск — от 3 символов (как в методичке: length > 2)

export default function SearchPage() {
  const [query, setQuery] = useState('');
  // Текущий поиск: { title } или null. Каждый новый объект — новый запрос
  // (кнопка с тем же текстом = повторить, например после ошибки сети).
  const [search, setSearch] = useState(null);
  // Результат последнего завершённого запроса и поиск, к которому он относится.
  const [result, setResult] = useState(null); // { search, movies, error }
  // Доп. задание: фильтр по году (строки из полей ввода, '' — без ограничения).
  const [yearFrom, setYearFrom] = useState('');
  const [yearTo, setYearTo] = useState('');

  // status, movies, error не хранятся отдельно, а вычисляются при рендере:
  // нет рассинхронизации и не нужен setState синхронно внутри эффекта.
  let status;
  if (!search) status = 'idle';
  else if (result?.search !== search) status = 'loading';
  else status = result.error ? 'error' : 'success';
  const movies = status === 'success' ? result.movies : [];
  const error = status === 'error' ? result.error : null;

  // Фильтрация на клиенте — тоже вычисление при рендере, отдельное состояние не нужно.
  const from = toYear(yearFrom);
  const to = toYear(yearTo);
  const rangeInvalid = from !== null && to !== null && from > to;
  const visibleMovies = rangeInvalid ? [] : movies.filter((m) => matchesYears(m, from, to));
  const filterActive = from !== null || to !== null;

  // Шаг 7. Автопоиск при вводе: debounce через useEffect + setTimeout.
  // Каждое изменение query сбрасывает предыдущий таймер (cleanup).
  useEffect(() => {
    const title = query.trim();
    const timer = setTimeout(() => {
      if (title.length >= MIN_AUTO_LENGTH) {
        // Тот же текст уже ищется/найден (например, нажали Enter раньше таймера) —
        // возвращаем prev, React не перерисовывает, повторного запроса нет.
        setSearch((prev) => (prev?.title === title ? prev : { title }));
      } else if (title === '') {
        setSearch(null); // поле очищено — возвращаемся в idle
      }
      // 1–2 символа: автопоиск не запускаем, но и не сбрасываем — можно найти кнопкой.
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [query]);

  // Запрос к API для текущего поиска. При смене поиска (или размонтировании)
  // предыдущий запрос отменяется — устаревший ответ не перезапишет новый.
  useEffect(() => {
    if (!search) return;

    const controller = new AbortController();
    searchMovies(search.title, { signal: controller.signal })
      .then((found) => setResult({ search, movies: found, error: null }))
      .catch((err) => {
        if (err.name === 'AbortError') return; // отменён нами — это не ошибка
        setResult({ search, movies: [], error: err.message });
      });

    return () => controller.abort();
  }, [search]);

  // Кнопка «Найти» и Enter (через submit формы) — поиск сразу, без ожидания таймера.
  const handleSubmit = (e) => {
    e.preventDefault();
    const title = query.trim();
    if (!title || status === 'loading') return; // пустой запрос и повтор во время загрузки
    setSearch({ title });
  };

  return (
    <main>
      <h1>Поиск фильмов</h1>

      <form className="search" onSubmit={handleSubmit}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Название фильма, например: Matrix"
          aria-label="Название фильма"
        />
        <button type="submit" disabled={status === 'loading' || !query.trim()}>
          Найти
        </button>
      </form>

      <YearFilter
        from={yearFrom}
        to={yearTo}
        onFromChange={setYearFrom}
        onToChange={setYearTo}
        onReset={() => {
          setYearFrom('');
          setYearTo('');
        }}
      />
      {rangeInvalid && <p className="warning">«Год от» больше, чем «Год до».</p>}

      {status === 'idle' && (
        <p>
          Введите название фильма: поиск начнётся сам (от {MIN_AUTO_LENGTH} символов) или
          нажмите «Найти».
        </p>
      )}

      {status === 'loading' && <p>Загрузка...</p>}

      {status === 'error' && (
        <div className="error">
          <p>Ошибка: {error}</p>
        </div>
      )}

      {status === 'success' && movies.length === 0 && (
        <p>Ничего не найдено по вашему запросу.</p>
      )}

      {status === 'success' && movies.length > 0 && filterActive && !rangeInvalid && (
        <p className="filter-info">
          Показано {visibleMovies.length} из {movies.length}. Фильтр применяется к уже найденным
          результатам (OMDb возвращает до 10 фильмов на запрос).
        </p>
      )}

      {status === 'success' && movies.length > 0 && visibleMovies.length === 0 && !rangeInvalid && (
        <p>Среди найденных нет фильмов в выбранном диапазоне лет.</p>
      )}

      {status === 'success' && visibleMovies.length > 0 && (
        <div className="movie-list">
          {visibleMovies.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} />
          ))}
        </div>
      )}
    </main>
  );
}

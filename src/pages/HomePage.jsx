import { useEffect, useState } from 'react';
import MovieCard from '../components/MovieCard';
import { searchMovies } from '../omdb';

export default function HomePage() {
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    searchMovies('Marvel', { signal: controller.signal })
      .then((movies) => {
        if (!controller.signal.aborted) setResult({ movies });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ error: error.message });
      });

    return () => controller.abort();
  }, []);

  return (
    <main>
      <h1>Подборка Marvel</h1>
      {!result && <p role="status">Загрузка подборки…</p>}
      {result?.error && <p className="error" role="alert">{result.error}</p>}
      {result?.movies?.length === 0 && <p>Фильмы не найдены.</p>}
      {result?.movies?.length > 0 && (
        <div className="movie-list">
          {result.movies.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} />
          ))}
        </div>
      )}
    </main>
  );
}

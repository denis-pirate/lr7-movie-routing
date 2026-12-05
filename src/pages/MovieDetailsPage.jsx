import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import MoviePoster from '../components/MoviePoster';
import { getMovieDetails } from '../omdb';

export default function MovieDetailsPage() {
  const { id } = useParams();
  const { state, key } = useLocation();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const validId = /^tt\d+$/.test(id ?? '');
  const matchingResult = result?.key === key ? result : null;
  const preview = state?.movie?.imdbID === id ? state.movie : null;
  const movie = matchingResult?.movie ?? preview;
  const error = validId ? matchingResult?.error : 'Неверный IMDb ID фильма.';

  useEffect(() => {
    if (!validId) return;

    const controller = new AbortController();
    getMovieDetails(id, { signal: controller.signal })
      .then((details) => {
        if (!controller.signal.aborted) setResult({ key, movie: details });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ key, error: error.message });
      });

    return () => controller.abort();
  }, [id, key, validId]);

  function handleBack() {
    if (preview) navigate(-1);
    else navigate('/search', { replace: true });
  }

  return (
    <main>
      <button type="button" className="secondary back-button" onClick={handleBack}>
        ← Назад
      </button>
      <h1>{movie?.Title ?? 'Детали фильма'}</h1>
      {movie && (
        <div className="movie-details">
          <MoviePoster key={movie.imdbID} movie={movie} />
          <div>
            <p><strong>Год:</strong> {movie.Year}</p>
            {matchingResult?.movie && (
              <>
                <p><strong>Жанр:</strong> {movie.Genre}</p>
                <p><strong>Режиссёр:</strong> {movie.Director}</p>
                <h2>Сюжет</h2>
                <p>{movie.Plot && movie.Plot !== 'N/A' ? movie.Plot : 'Описание отсутствует.'}</p>
              </>
            )}
          </div>
        </div>
      )}
      {validId && !matchingResult && <p role="status">Загрузка деталей…</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </main>
  );
}

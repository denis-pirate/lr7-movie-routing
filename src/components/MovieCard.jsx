import { Link } from 'react-router-dom';
import MoviePoster from './MoviePoster';

export default function MovieCard({ movie }) {
  return (
    <article className="movie-card">
      <Link to={`/movie/${movie.imdbID}`} state={{ movie }}>
        <MoviePoster movie={movie} />
        <h3>{movie.Title}</h3>
      </Link>
      <p><strong>Год:</strong> {movie.Year}</p>
    </article>
  );
}

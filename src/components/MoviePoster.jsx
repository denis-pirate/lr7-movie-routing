import { useState } from 'react';

const NO_POSTER = `${import.meta.env.BASE_URL}no-poster.svg`;

export default function MoviePoster({ movie }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const { Poster: poster, Title: title } = movie;
  const hasPoster = poster && poster !== 'N/A' && poster !== failedUrl;

  return (
    <img
      src={hasPoster ? poster : NO_POSTER}
      alt={hasPoster ? `Постер: ${title}` : 'Постер отсутствует'}
      onError={hasPoster ? () => setFailedUrl(poster) : undefined}
    />
  );
}

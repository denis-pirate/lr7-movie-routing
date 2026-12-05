// Работа с OMDb API: формирование URL, разбор ответа, понятные сообщения об ошибках.

// Ключ берётся из .env.local (VITE_OMDB_API_KEY=...), файл не попадает в git.
// Важно: в клиентском приложении ключ всё равно виден в собранном JS и во вкладке Network.
const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const BASE_URL = 'https://www.omdbapi.com/';

// OMDb сообщает об ошибках полем Error (и Response: "False"), иногда с HTTP 401.
const MESSAGES = {
  'Invalid API key!': 'неверный API-ключ OMDb (проверьте VITE_OMDB_API_KEY и активацию ключа по ссылке из письма)',
  'No API key provided.': 'не передан API-ключ OMDb',
  'Request limit reached!': 'исчерпан дневной лимит запросов OMDb',
  'Too many results.': 'слишком много результатов — уточните запрос',
};

// «Ничего не найдено» — не ошибка, а пустой результат.
const NOT_FOUND = 'Movie not found!';

async function request(params, signal) {
  if (!API_KEY) {
    throw new Error('не задан API-ключ: создайте .env.local с VITE_OMDB_API_KEY=... и перезапустите npm run dev');
  }

  const query = Object.entries({ ...params, apikey: API_KEY })
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

  let res;
  try {
    res = await fetch(`${BASE_URL}?${query}`, { signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err; // отмена — не ошибка, пробрасываем как есть
    // fetch бросает TypeError, если ответа нет вообще: нет сети, DNS, блокировка, CORS
    // cause сохраняет исходную ошибку (видна в консоли) — правило ESLint preserve-caught-error
    throw new Error('не удалось связаться с OMDb (нет сети, сайт недоступен или заблокирован)', {
      cause: err,
    });
  }

  // Тело читаем и при !res.ok: на неверный ключ OMDb отвечает 401 с JSON { Error: ... }
  let data = null;
  try {
    data = await res.json();
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    // тело не JSON — ниже сообщим код ответа
  }

  if (data?.Response === 'False') {
    if (data.Error === NOT_FOUND) return { notFound: true };
    throw new Error(MESSAGES[data.Error] ?? data.Error ?? 'неизвестная ошибка OMDb');
  }
  if (!res.ok) throw new Error(`сервер OMDb ответил кодом ${res.status}`);
  if (!data) throw new Error('сервер OMDb вернул некорректный ответ');
  return data;
}

// Поиск по названию: массив фильмов (пустой, если ничего не найдено).
export async function searchMovies(title, { signal } = {}) {
  const data = await request({ s: title }, signal);
  if (data.notFound) return [];
  return data.Search ?? [];
}

export async function getMovieDetails(imdbID, { signal } = {}) {
  const data = await request({ i: imdbID, plot: 'full' }, signal);
  if (data.notFound) throw new Error('Фильм с таким IMDb ID не найден.');
  return data;
}

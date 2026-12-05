// Фильтрация по году на клиенте.
// Поле Year у OMDb: "1999" (фильм), "2005–2013" (сериал), "2019–" (сериал ещё идёт).
// Тире — U+2013, но на всякий случай принимаем и обычный дефис.

// Возвращает [начало, конец] или null, если год не распознан.
export function parseYears(year) {
  const match = /^(\d{4})(?:\s*[–-]\s*(\d{4})?)?/.exec(year ?? '');
  if (!match) return null;
  const start = Number(match[1]);
  const isRange = /[–-]/.test(year);
  const end = match[2] ? Number(match[2]) : isRange ? Infinity : start;
  return [start, end];
}

// Пересекается ли период фильма с выбранным диапазоном [from, to].
// Пустая граница (null) — без ограничения с этой стороны.
export function matchesYears(movie, from, to) {
  if (from === null && to === null) return true;
  const years = parseYears(movie.Year);
  if (!years) return false; // год неизвестен — при активном фильтре не показываем
  const [start, end] = years;
  return (to === null || start <= to) && (from === null || end >= from);
}

// Строка из поля ввода → число или null.
export function toYear(value) {
  const trimmed = value.trim();
  return trimmed === '' ? null : Number(trimmed);
}

import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main>
      <h1>404 — Страница не найдена</h1>
      <p>Проверьте адрес или вернитесь на главную.</p>
      <Link to="/">На главную</Link>
    </main>
  );
}

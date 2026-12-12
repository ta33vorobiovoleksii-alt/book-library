# NestJS API та React-каталог BookLibrary

Ці застосунки використовують ту саму SQLite-базу Symfony-проєкту:
`var/data.db`. API відкриває її лише для читання, тому дані й адмінка
Symfony залишаються без змін. Для роботи потрібен Node.js 22.13 або новіший
(API використовує вбудований `node:sqlite`).

## Запуск API

У першому терміналі:

```powershell
cd apps/api
npm install
npm run start:dev
```

За замовчуванням API слухає `http://localhost:3001`. Якщо файл бази розміщений
в іншому місці, задайте `SQLITE_DB_PATH` (абсолютний шлях або шлях від папки
`apps/api`). Для зміни порту та дозволених origin фронтенду можна задати
`PORT` і `FRONTEND_ORIGIN` (кілька origin розділяються комами).

## Запуск фронтенду

У другому терміналі:

```powershell
cd apps/web
npm install
npm run dev
```

Відкрийте адресу Vite, зазвичай `http://localhost:5173`. За потреби адресу API
можна змінити через `VITE_API_URL`, наприклад
`VITE_API_URL=http://localhost:3001/api`.

## API

- `GET /api/books` — список книг: `{ count, items }`.
- `GET /api/books/:id` — деталі книги.
- `GET /api/authors` — автори для фільтра.
- `GET /api/books?q=dune&author=1&yearFrom=1960&yearTo=1970` — фільтрація за
  назвою/автором, автором і діапазоном років. Параметри фільтрів необов'язкові.

Перевірки API: `cd apps/api; npm test`. Перевірка збірки фронтенду:
`cd apps/web; npm run build`.

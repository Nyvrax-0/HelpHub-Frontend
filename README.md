# HelpHub — фронтенд

Фронтенд платформы HelpHub (НКО публикуют задачи, волонтёры откликаются, НКО отмечают часы).
Работает с REST API из репозитория бэкенда **HelpHub** (Django + DRF).

Стек: React 19 + Vite (JavaScript), React Router, axios, Bootstrap 5 + своя тема (`src/index.css`), Bootstrap Icons, шрифт Manrope.

## Запуск

1. Запусти бэкенд (репозиторий HelpHub): `python manage.py runserver` → API на http://localhost:8000/api/
2. Здесь:

       npm install
       cp .env.example .env     # если бэкенд не на localhost:8000 — поправь VITE_API_URL
       npm run dev

3. Открой **http://localhost:5173** (именно `localhost`, не `127.0.0.1` — так разрешено в CORS бэкенда).

Сборка для выкладки: `npm run build` → готовые файлы в папке `dist/`.

## Страницы

| Адрес | Кто | Что |
|---|---|---|
| `/` | все | главная |
| `/login`, `/register` | все | вход и регистрация (волонтёр или НКО) |
| `/tasks` | все | открытые задачи, фильтр по городу и дате |
| `/tasks/:id` | все | задача: галерея фото объекта, карта по адресу (Google Maps, ссылка в 2ГИС); волонтёр откликается/отменяет; НКО-автор загружает и удаляет фото, подтверждает, отклоняет, ставит часы, закрывает или удаляет задачу |
| `/tasks/new` | НКО | создать задачу и сразу приложить до 6 фото объекта |
| `/my/tasks` | НКО | мои задачи и число новых откликов |
| `/my/responses` | волонтёр | мои отклики |
| `/my/hours` | волонтёр | мои часы: итого и список |
| `/profile` | вошедший | email, город, телефон |

## Как устроено

| Файл / папка | Зачем |
|---|---|
| `src/api/photos.js` | загрузка и удаление фото объекта |
| `src/api/client.js` | axios-клиент: адрес API, JWT-токен в каждом запросе, автообновление токена, понятный текст ошибок |
| `src/auth/AuthContext.jsx` | кто вошёл: вход, регистрация, выход, роль (`useAuth()`) |
| `src/components/RequireAuth.jsx` | пускает на страницу только вошедших / нужную роль |
| `src/components/` | общие куски: меню, карточка задачи, бейджи статусов, пагинация |
| `src/pages/` | страницы |
| `src/utils/format.js` | даты и часы по-русски, названия статусов |

Вход: `POST /api/auth/login/` → токены `access` и `refresh` хранятся в `localStorage`.
Когда `access` истекает (1 час), клиент сам берёт новый по `refresh`; если и он истёк — выкидывает на вход.

## Деплой на Vercel

1. vercel.com → **Add New → Project** → импортировать этот репозиторий (Vite определится сам).
2. В **Environment Variables** добавить `VITE_API_URL` = `https://<имя>.onrender.com/api` (адрес бэкенда на Render).
3. Deploy. `vercel.json` отправляет все адреса на `index.html`, чтобы при обновлении страницы `/tasks/5` не было 404.
4. Адрес фронтенда (например `https://helphub-frontend.vercel.app`) вписать на Render в `CORS_ALLOWED_ORIGINS`.

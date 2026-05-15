# Tinder Front App

React frontend для сервиса знакомств Link.

## Что подключено к backend

- регистрация и создание анкеты;
- загрузка главной фотографии через backend;
- профиль пользователя и просмотр чужих профилей;
- рекомендательная колода через `/api/recommendations`;
- лайк/пропуск через `/api/swipes`;
- страница “Кто тебя лайкнул” через `/api/swipes/liked-you`;
- чаты через `/api/chats`;
- история и отправка сообщений через `/api/chats/{id}/messages`;
- уведомления через `/api/notifications`.

## Структура

Проект разложен ближе к Feature-Sliced Design:

```text
src/app
src/features/auth
src/shared/api
src/shared/constants
src/shared/lib
src/widgets/layout
src/pages
```

## Настройка API

Создай `.env` при необходимости:

```env
VITE_API_BASE_URL=http://localhost:8080
```

## Запуск

```bash
npm install
npm run dev
```

## Проверка

```bash
npm run lint
npm run build
```

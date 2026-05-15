# Tinder AI Platform backend

Микросервисный backend для курсового проекта сервиса знакомств Link.

## Что реализовано

- Redis не используется.
- Yandex Object Storage / AWS SDK не используются.
- `media-service` сохраняет фото локально в папку `uploads` и отдаёт их через gateway по `/uploads/**`.
- `gateway` — единая точка входа для frontend на `http://localhost:8080`.
- Реализованы основные сервисы из пояснительной записки:
  - `auth-service` — регистрация, авторизация, JWT, `/api/auth/me`, admin users;
  - `profile-service` — создание/редактирование анкеты, просмотр профиля, internal API карточек, admin profiles;
  - `media-service` — локальная загрузка и выдача фото;
  - `recommendation-service` — сбор рекомендательной колоды `/api/recommendations` без Redis;
  - `swipe-service` — лайки/пропуски, список “кто меня лайкнул”;
  - `match-service` — создание взаимных совпадений;
  - `chat-service` — создание чатов и хранение сообщений;
  - `notification-service` — уведомления о матчах и сообщениях;
  - `analytics-service` — статистика и отчёты администратора.

## Порты

| Сервис | Порт | Основные API |
|---|---:|---|
| gateway | 8080 | единая точка входа |
| auth-service | 8081 | `/api/auth/**`, `/api/admin/users/**` |
| profile-service | 8082 | `/api/profile/**`, `/api/profiles/**`, `/api/admin/profiles/**` |
| media-service | 8083 | `/api/media/**`, `/uploads/**` |
| swipe-service | 8084 | `/api/swipes/**` |
| match-service | 8085 | `/api/matches/**` |
| notification-service | 8086 | `/api/notifications/**` |
| analytics-service | 8087 | `/api/admin/analytics/**`, `/api/admin/reports` |
| chat-service | 8088 | `/api/chats/**` |
| recommendation-service | 8089 | `/api/recommendations`, `/api/feed` |

## Запуск PostgreSQL

```bash
docker compose up -d postgres
```

По умолчанию используются:

```properties
DB_URL=jdbc:postgresql://localhost:5432/tinder_ai
DB_USERNAME=postgres
DB_PASSWORD=postgres
```

## Сборка

```bash
chmod +x mvnw services/*/mvnw
./mvnw clean package -DskipTests
```

## Запуск сервисов

Открывай отдельный терминал на каждый сервис:

```bash
./mvnw -pl services/auth-service spring-boot:run
./mvnw -pl services/media-service spring-boot:run
./mvnw -pl services/profile-service spring-boot:run
./mvnw -pl services/swipe-service spring-boot:run
./mvnw -pl services/match-service spring-boot:run
./mvnw -pl services/chat-service spring-boot:run
./mvnw -pl services/notification-service spring-boot:run
./mvnw -pl services/analytics-service spring-boot:run
./mvnw -pl services/recommendation-service spring-boot:run
./mvnw -pl services/gateway spring-boot:run
```

## Минимальная проверка API через gateway

Регистрация:

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"login":"alex01","password":"password123","confirmPassword":"password123"}'
```

Логин:

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"alex01","password":"password123"}'
```

После логина используй `accessToken`:

```bash
curl http://localhost:8080/api/recommendations \
  -H "Authorization: Bearer <accessToken>"
```

## Фото

Файлы сохраняются локально в `uploads`. Наружная ссылка формируется как:

```text
http://localhost:8080/uploads/<filename>
```

Frontend уже умеет отображать такие ссылки.

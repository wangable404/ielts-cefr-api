# CEFR / IELTS Backend (Express + Sequelize + OpenRouter)

REST API для платформы подготовки к IELTS / CEFR: генерация статей со словарём, грамматических карточек, тестов и вопросов для Speaking через OpenRouter, а также загрузка и хранение аудиоответов пользователей.

## Стек

- Node.js, Express 5
- PostgreSQL, Sequelize
- JWT, bcrypt
- Express FileUpload
- OpenAI SDK (OpenRouter API)

## Установка и запуск

1. Установите зависимости:
   ```bash
   npm install
   ```

2. Создайте `.env` на основе `.env.example` и укажите свои переменные окружения:
   ```bash
   cp .env.example .env
   ```

3. Запустите сервер:
   ```bash
   # разработка
   npm run dev

   # продакшен
   npm start
   ```

## Основные эндпоинты

Базовый префикс: `/api/v1`

### Пользователи (`/api/v1/user`)

| Метод | Путь | Доступ | Описание |
| --- | --- | --- | --- |
| `POST` | `/create` | Публичный | Создание пользователя и выдача JWT |
| `POST` | `/login` | Публичный | Авторизация по email и паролю |
| `GET` | `/check` | Авторизованный | Проверка токена и получение текущего пользователя |
| `GET` | `/` | Публичный | Список пользователей (без паролей) |

### Тесты и генерация (`/api/v1/test`)

| Метод | Путь | Доступ | Описание |
| --- | --- | --- | --- |
| `POST` | `/generate/article` | Публичный | Генерация и сохранение статьи со словарём |
| `GET` | `/:type/article` | Публичный | Случайная статья по типу (`IELTS` / `CEFR`) |
| `POST` | `/generate/flashcards` | Публичный | Генерация и сохранение 5 карточек |
| `GET` | `/:type/flashcards` | Публичный | 5 случайных карточек по типу |
| `POST` | `/generate/grammar-test` | Публичный | Генерация и сохранение грамматического теста |
| `GET` | `/:type/grammar-test` | Публичный | 5 случайных грамматических вопросов |
| `POST` | `/generate/speaking-question` | Публичный | Генерация вопросов для Speaking |
| `GET` | `/:type/speaking-question` | Публичный | 5 случайных вопросов для Speaking |
| `POST` | `/:type/upload/speaking-question` | Авторизованный | Загрузка аудиоответов (`.webm`) для Speaking-теста |
| `GET` | `/user/:userId/speaking-question` | Публичный | Список пройденных Speaking-тестов пользователя |

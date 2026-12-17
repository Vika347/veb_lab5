# Лабораторная работа №5 — Student Management

SvelteKit + Java (Jakarta EE / Payara) + PostgreSQL.

## Запуск

1. Установить Docker Desktop и запустить его.
2. В корне проекта скопировать `.env.example` в `.env`:

   macOS / Linux:

   ```bash
   cp .env.example .env
   ```

   Windows (PowerShell):

   ```powershell
   Copy-Item .env.example .env
   ```

3. В `.env` указать свой пароль PostgreSQL и случайный
   `JWT_SECRET` длиной не менее 32 байт.

4. Собрать и запустить контейнеры:

   ```bash
   docker compose up --build
   ```

5. После завершения развёртывания Payara открыть
   [http://localhost:3000](http://localhost:3000).

### Адреса сервисов

| Сервис | Адрес |
|---|---|
| Frontend | http://localhost:3000 |
| Java API | http://localhost:8081/student-management/api |
| PostgreSQL | localhost:5433 |

### Тестовые данные

При первом запуске создаются 1000 тестовых студентов
и локальные аккаунты:

| Роль | Логин | Пароль |
|---|---|---|
| ADMIN | `admin` | `Admin12345!` |
| USER | `user` | `User12345!` |

Не использовать эти пароли вне локальной лабораторной работы.

Если база уже была создана, SQL инициализации повторно
не выполняется.

Для полного сброса тестовой базы:

```bash
docker compose down -v
```

> Внимание: команда удаляет все данные базы.

## Запуск frontend отдельно

Запустить PostgreSQL и Payara:

```bash
docker compose up --build postgres payara
```

В отдельном терминале выполнить:

```bash
cd frontend
npm install
npm run dev
```

Открыть [http://localhost:5173](http://localhost:5173).

API по умолчанию локальный. При необходимости можно
задать `JAVA_API_URL` в файле `frontend/.env`.


## Java-backend

Java-backend перенесён из ЛР3.

Добавлен защищённый endpoint:

```http
GET /auth/profile
```

Логика CRUD и ролей осталась в Java.

Старый HTML-интерфейс сохранён внутри WAR.
Для ЛР5 необходимо использовать frontend на порту 3000.



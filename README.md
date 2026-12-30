# Task Manager Migration

This directory contains an isolated copy of the active React Task Manager and a Spring Boot REST API. The original project files are unchanged.

## Backend

The backend is in `backend/` and uses Spring Boot, Gradle, Spring Data MongoDB, and a controller/service/repository/entity/DTO/mapper structure.

1. Start MongoDB locally on the default port (`27017`).
2. Open `backend/` as a Gradle project in IntelliJ IDEA, allow Gradle sync to finish, then run `TodoMigrationApplication`.
3. Or start the API from `backend/` with:

   ```shell
   gradle bootRun
   ```

The API listens on `http://localhost:8080` and connects to the local `JavaTODO` MongoDB database. MongoDB creates the database and `tasks` collection automatically when the first task is saved.

## Frontend

The copied frontend is in `frontend/`. Open `frontend/` in VS Code, install its dependencies there with `npm install`, then run `npm run dev`. By default, it calls `http://localhost:8080/api`; set `VITE_API_BASE_URL` to use a different API base URL. Set `FRONTEND_ORIGIN` for a non-default frontend origin.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/tasks` | List tasks |
| `POST` | `/api/tasks` | Create a task |
| `PUT` | `/api/tasks/{id}` | Update title, priority, due date, and tags |
| `PATCH` | `/api/tasks/{id}/completion` | Set completion state |
| `DELETE` | `/api/tasks/{id}` | Delete a task |

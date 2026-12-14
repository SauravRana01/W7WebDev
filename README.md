# Collaborative To-Do REST API

An Express 4 and MongoDB API with a Mongoose task model, strict request validation, production-safe JSON errors, and a ready-to-import Postman collection.

## Quick start

1. Install Node.js 20 or newer and MongoDB Community Server, or create a MongoDB Atlas cluster.
2. In Windows PowerShell, run `Copy-Item .env.example .env`, then edit `.env` and set `MONGODB_URI` to your local URI or Atlas connection string. Keep `.env` private.
3. Run `npm.cmd install`, then `npm.cmd start` (or `npm.cmd run dev`).
4. Import `postman/Collaborative-ToDo-API.postman_collection.json` into Postman. The collection uses `http://localhost:3000` by default.
5. Open `http://localhost:3000` for the web app and confirm database readiness at `GET http://localhost:3000/health`.

The responsive Daymark web interface is served from `public/` by the same Express process. It supports task creation, editing, completion, deletion, due dates, and All/To do/Completed filters. All changes persist through `/api/tasks` to MongoDB and are shared by clients using the same database.

## Endpoints

| Method | Path | Result |
|---|---|---|
| POST | `/api/tasks` | Create a task; 201 and `Location` header |
| GET | `/api/tasks` | List tasks; optional `?completed=true` or `false` |
| GET | `/api/tasks/:id` | Read one; 404 if absent |
| PUT | `/api/tasks/:id` | Replace task fields; title required |
| PATCH | `/api/tasks/:id` | Update supplied fields |
| DELETE | `/api/tasks/:id` | Delete; 204 with empty body |

Tasks have a MongoDB ObjectId exposed as `id`, a required trimmed title (1–100 characters), optional description and ISO 8601 due date, a boolean completion flag defaulting to false, and automatic timestamps. All tasks belong to one shared collection, matching the assignment's collaborative shared-list model. This starter has no user authentication or per-user authorization; deploy behind an identity layer if access should be restricted.

## Response shape

Successful item responses use `{ "data": { ...task } }`; list responses use `{ "data": [...], "meta": { "count": n } }`. Errors use `{ "error": { "message": "...", "details": [...], "requestId": "..." } }`. Internal errors are logged with the request ID and returned without stack traces.

## Production notes

Configure `NODE_ENV=production`, use a secret-bearing Atlas URI stored in the hosting provider's secret manager, restrict `CORS_ORIGIN`, and put the service behind HTTPS. The API has request size limits, security headers, rate limiting, graceful shutdown, readiness reporting, and a MongoDB index for completion/date list queries. Backups, authentication, authorization, monitoring, and deployment-specific secrets must be configured for the target environment. No secrets belong in source control.

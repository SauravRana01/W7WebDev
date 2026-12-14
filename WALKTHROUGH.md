# 3–5 minute operational walkthrough

Suggested recording length: about 4 minutes. This is a screen-recording cue sheet; record in Postman and your editor after setting `MONGODB_URI` and starting the API.

1. **0:00–0:35 — Start and persistence.** Show the project tree, `.env` with the URI obscured, terminal output `MongoDB connected` and `API listening`, then open `/health` and show database readiness.
2. **0:35–1:10 — Schema and validation.** Show `src/models/task.js` and `src/validators/task.js`: required trimmed title, 100-character cap, defaults, due date, IDs, timestamps. Send the saved missing-title POST and show 400 JSON.
3. **1:10–2:00 — Create and read.** Send the successful POST and point out 201, `Location`, generated ID, and timestamps. Then send GET all and GET one, showing the saved object.
4. **2:00–2:40 — Query filter and update.** Send a completed filter request. Use PUT with the full body, then PATCH to change `isCompleted`; show the 200 result and refreshed timestamps.
5. **2:40–3:20 — Not found and delete.** Send the prepared missing-ID GET and show 404. Delete the created task and show 204; list tasks again to demonstrate removal.
6. **3:20–4:00 — Error handling and handoff.** Briefly show `src/middleware/errors.js`, the generic 500 response behavior and request ID. Show the Postman collection, `.env.example`, `DATABASE_SETUP.md`, and report. Keep credentials blurred throughout.

Speak to the observed live responses; do not claim a live Atlas connection until the Atlas URI is configured and the health endpoint reports `connected`.

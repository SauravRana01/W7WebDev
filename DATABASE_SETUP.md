# Database setup and connection proof

The server connects to MongoDB before it starts accepting traffic. The connection is configured in `src/db.js`; the Mongoose `Task` schema uses `timestamps: true`, so MongoDB records include `createdAt` and `updatedAt`.

## Local MongoDB

In Windows PowerShell, copy `.env.example` to `.env` with `Copy-Item .env.example .env`, then open it with `notepad .env` and set `MONGODB_URI`. For a local MongoDB server, the example URI is `mongodb://127.0.0.1:27017/collaborative_todo`. Run `npm.cmd install` and `npm.cmd start`. A successful connection logs `MongoDB connected`; `GET /health` then returns HTTP 200 with `{"status":"ok","database":"connected"}`.

## MongoDB Atlas

Create a cluster and database user in Atlas, allow the current network address in Network Access, and copy the Node.js connection string. Replace its database name with `collaborative_todo`, URL-encode reserved characters in the password, and set that URI as `MONGODB_URI` in `.env`. Do not commit `.env` or paste credentials into source files. Use a restricted database user and private network rules for a deployed service.

The `MONGODB_URI` value is intentionally a placeholder until the account owner supplies/configures their own secret. Atlas login is performed by the owner; this repository does not contain live credentials.

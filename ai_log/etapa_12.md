# Stage 12: AI log

## Tools
- Claude

## Key requests

### 1. Stage 12 steps adapted to MotoVault
Asked: Read the Stage 12 guide and my project and tell me, step by step, how to run the frontend, the backend and MariaDB together with one command.
- Got: the retry loop in `server.js`, `backend/Dockerfile`, `frontend/Dockerfile` (build with Node, served by nginx), `frontend/nginx.conf`, the two `.dockerignore` files, the three services in `docker-compose.yml` and the new values in `.env.example`.
- Changed or rejected: the database, the user and the container names stay `motovault`, not `taskflow`; the comments and messages are in English, like the rest of my code.

### 2. Which address goes where
Asked: Why the backend uses `db` for the database, but the frontend uses `http://localhost:3001` for the API.
- Got: inside the compose network the service name is the address, but the React code runs in the browser, on my computer, where the name `backend` means nothing. `VITE_API_URL` is written into the files at build time, so it is a build argument.
- Changed or rejected: `CORS_ORIGIN` is now `http://localhost:8080`, the port of the frontend served by nginx.

### 3. Testing from zero
Asked: How to check that the project starts like on the computer of someone who has just cloned it.
- Got: `docker compose down -v`, a new clone in `test-final`, `cp .env.example .env`, `docker compose up --build`, then the checks: login on 8080, the list loads, refresh on `/products/3` is not a 404, the data stays after `down` and `up`.
- Changed or rejected: in the `.env` of the test I changed the passwords and put a newly generated `JWT_SECRET`.

## What I learned / what did not work
I learned the difference between an image and a container, and that the order of the lines in a Dockerfile matters: `package*.json` is copied first, so the dependencies stay in the cache. The frontend image has only nginx and the built files, no Node. Without `try_files`, nginx gives its own 404 when I refresh a detail page, because there is no file with that name on the disk. The database no longer publishes port 3306, it is used only from the compose network. Compose refuses to start when `JWT_SECRET` is missing from `.env`, and it says exactly what is missing.
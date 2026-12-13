# Little List

A small task list app built with Node.js and Express. Add tasks, mark them complete, and remove them.

## Run locally

```sh
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). Set the `PORT` environment variable to use a different port.

Tasks are stored in memory and will reset when the server restarts.

## API

- `GET /api/tasks` — list tasks
- `POST /api/tasks` — create a task with `{ "title": "..." }`
- `PATCH /api/tasks/:id` — set completion with `{ "completed": true }`
- `DELETE /api/tasks/:id` — remove a task

Run the tests with `npm test`.

const express = require("express");
const path = require("node:path");

const app = express();
const tasks = [];
let nextId = 1;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/tasks", (req, res) => {
  res.json(tasks);
});

app.post("/api/tasks", (req, res) => {
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";

  if (!title) {
    return res.status(400).json({ error: "Task title is required." });
  }

  const task = { id: nextId++, title, completed: false };
  tasks.push(task);
  return res.status(201).json(task);
});

app.patch("/api/tasks/:id", (req, res) => {
  const task = tasks.find((item) => item.id === Number(req.params.id));
  if (!task) {
    return res.status(404).json({ error: "Task not found." });
  }
  if (typeof req.body?.completed !== "boolean") {
    return res.status(400).json({ error: "Completed must be a boolean." });
  }

  task.completed = req.body.completed;
  return res.json(task);
});

app.delete("/api/tasks/:id", (req, res) => {
  const index = tasks.findIndex((item) => item.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: "Task not found." });
  }

  tasks.splice(index, 1);
  return res.status(204).end();
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Task list app listening on http://localhost:${port}`);
  });
}

module.exports = app;

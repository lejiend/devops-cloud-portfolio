const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const app = require("../server");

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("creates tasks, updates completion, and deletes tasks", async () => {
  const createdResponse = await fetch(`${baseUrl}/api/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "  Ship the app  " }),
  });
  assert.equal(createdResponse.status, 201);
  const task = await createdResponse.json();
  assert.equal(task.title, "Ship the app");
  assert.equal(task.completed, false);

  const updatedResponse = await fetch(`${baseUrl}/api/tasks/${task.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed: true }),
  });
  assert.equal(updatedResponse.status, 200);
  assert.equal((await updatedResponse.json()).completed, true);

  const deletedResponse = await fetch(`${baseUrl}/api/tasks/${task.id}`, {
    method: "DELETE",
  });
  assert.equal(deletedResponse.status, 204);
  assert.deepEqual(await (await fetch(`${baseUrl}/api/tasks`)).json(), []);
});

test("rejects invalid task input and reports missing tasks", async () => {
  const invalidResponse = await fetch(`${baseUrl}/api/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "   " }),
  });
  assert.equal(invalidResponse.status, 400);

  const missingResponse = await fetch(`${baseUrl}/api/tasks/999`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed: true }),
  });
  assert.equal(missingResponse.status, 404);
});

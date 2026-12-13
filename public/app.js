const form = document.querySelector("#task-form");
const nameForm = document.querySelector("#name-form");
const nameInput = document.querySelector("#user-name");
const welcome = document.querySelector("#welcome");
const input = document.querySelector("#task-title");
const list = document.querySelector("#task-list");
const count = document.querySelector("#task-count");
const emptyState = document.querySelector("#empty-state");
const message = document.querySelector("#message");

function showWelcome(name) {
  welcome.textContent = `Small steps add up, ${name}. What’s on your mind?`;
  nameForm.hidden = true;
}

const savedName = localStorage.getItem("little-list-name");
if (savedName) {
  showWelcome(savedName);
}

nameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name) return;

  localStorage.setItem("little-list-name", name);
  showWelcome(name);
});

async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || "Something went wrong. Please try again.");
  }
  return response.status === 204 ? null : response.json();
}

function renderTasks(tasks) {
  list.replaceChildren();
  emptyState.hidden = tasks.length > 0;
  count.textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;

  for (const task of tasks) {
    const item = document.createElement("li");
    item.className = `task${task.completed ? " is-complete" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark "${task.title}" ${task.completed ? "incomplete" : "complete"}`);
    checkbox.addEventListener("change", async () => {
      try {
        await request(`/api/tasks/${task.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ completed: checkbox.checked }),
        });
        await loadTasks();
      } catch (error) {
        showMessage(error.message);
        checkbox.checked = task.completed;
      }
    });

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;

    const removeButton = document.createElement("button");
    removeButton.className = "remove-button";
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove "${task.title}"`);
    removeButton.addEventListener("click", async () => {
      try {
        await request(`/api/tasks/${task.id}`, { method: "DELETE" });
        await loadTasks();
      } catch (error) {
        showMessage(error.message);
      }
    });

    item.append(checkbox, title, removeButton);
    list.append(item);
  }
}

function showMessage(text = "") {
  message.textContent = text;
}

async function loadTasks() {
  try {
    renderTasks(await request("/api/tasks"));
  } catch (error) {
    showMessage(error.message);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) return;

  try {
    await request("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    form.reset();
    showMessage("");
    input.focus();
    await loadTasks();
  } catch (error) {
    showMessage(error.message);
  }
});

loadTasks();

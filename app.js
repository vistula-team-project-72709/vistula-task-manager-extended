import { getCategories, getTasks, createCategory, createTask, updateTask, deleteTask } from "./api.js";

const element = (id) => document.getElementById(id);
const taskForm = element("task-form");
const categoryForm = element("category-form");
const taskCategory = element("task-category");
const categoryFilter = element("category-filter");
const statusFilter = element("status-filter");
const taskList = element("tasks");
const status = element("app-status");
const errorNotice = element("app-error");
const retry = element("retry");
let editingId;
let ready = false;
let busy = false;
let taskRequest;

function updateControls() {
  element("task-fields").disabled = !ready || busy || taskCategory.options.length < 2;
  element("category-fields").disabled = !ready || busy;
  element("filters").disabled = !ready || busy;
  taskList.querySelectorAll("button").forEach((button) => { button.disabled = busy; });
}

function setNotice(message = "", error = false) {
  status.hidden = !message || error;
  status.textContent = error ? "" : message;
  errorNotice.hidden = !message || !error;
  errorNotice.textContent = error ? message : "";
}

function renderCategories(categories) {
  const selectedCategory = taskCategory.value;
  const selectedFilter = categoryFilter.value;
  const entries = categories.map(({ id, name }) => new Option(name, id));

  taskCategory.replaceChildren(new Option("Select a category", ""), ...entries);
  categoryFilter.replaceChildren(
    new Option("All categories", ""),
    ...entries.map((option) => option.cloneNode(true))
  );
  taskCategory.value = entries.some(({ value }) => value === selectedCategory) ? selectedCategory : "";
  categoryFilter.value = entries.some(({ value }) => value === selectedFilter) ? selectedFilter : "";

  const labels = categories.map(({ name }) => {
    const item = document.createElement("li");
    item.textContent = name;
    return item;
  });
  element("categories").replaceChildren(...labels);
}

function setEditor(task) {
  editingId = task?.id;
  taskForm.reset();
  element("title").value = task?.title ?? "";
  element("description").value = task?.description ?? "";
  taskCategory.value = task ? String(task.category_id) : categoryFilter.value;
  element("task-form-heading").textContent = task ? "Edit task" : "New task";
  element("save-task").textContent = task ? "Save changes" : "Add task";
  element("cancel-edit").hidden = !task;
}

function renderTask(task) {
  const item = element("task-template").content.firstElementChild.cloneNode(true);
  item.classList.toggle("completed", task.completed);
  item.querySelector("h3").textContent = task.title;

  const description = item.querySelector(".task-description");
  description.hidden = !task.description;
  description.textContent = task.description || "";
  item.querySelector(".badge").textContent = task.categories?.name ?? "Category unavailable";

  const toggle = item.querySelector(".toggle");
  toggle.textContent = task.completed ? "✓" : "";
  toggle.setAttribute("aria-label", "Completed: " + task.title);
  toggle.setAttribute("aria-pressed", String(task.completed));
  toggle.addEventListener("click", () => {
    mutate(() => updateTask(task.id, { completed: !task.completed }), "Task updated.");
  });

  item.querySelector(".edit").addEventListener("click", () => {
    setEditor(task);
    element("title").focus();
  });

  item.querySelector(".delete").addEventListener("click", () => {
    if (!window.confirm("Delete “" + task.title + "”?")) return;
    mutate(async () => {
      await deleteTask(task.id);
      if (editingId === task.id) setEditor();
    }, "Task deleted.");
  });

  return item;
}

async function refreshTasks() {
  taskRequest?.abort();
  const controller = new AbortController();
  taskRequest = controller;
  const message = element("task-message");
  const count = element("task-count");
  taskList.replaceChildren();
  message.textContent = "Loading tasks…";
  message.hidden = false;
  count.hidden = true;

  try {
    const tasks = await getTasks({
      category: categoryFilter.value,
      completed: statusFilter.value,
      signal: controller.signal
    });
    if (controller.signal.aborted) return;
    taskList.replaceChildren(...tasks.map(renderTask));
    count.textContent = tasks.length + (tasks.length === 1 ? " task" : " tasks");
    count.hidden = false;
    message.textContent = "No tasks match these filters.";
    message.hidden = tasks.length > 0;
  } catch (error) {
    if (controller.signal.aborted) return;
    message.textContent = "Could not load tasks.";
    throw error;
  } finally {
    updateControls();
  }
}

async function mutate(action, message, refreshCategories = false) {
  if (busy) return;
  busy = true;
  updateControls();
  setNotice("Saving…");
  retry.hidden = true;

  try {
    await action();
    try {
      if (refreshCategories) renderCategories(await getCategories());
      await refreshTasks();
      setNotice(message);
    } catch (error) {
      setNotice(message + " Could not refresh the board. " + error.message, true);
      retry.hidden = false;
    }
  } catch (error) {
    setNotice(error.message, true);
  } finally {
    busy = false;
    updateControls();
  }
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = element("title").value.trim();
  if (!title) {
    setNotice("Enter a task title.", true);
    element("title").focus();
    return;
  }

  const task = {
    title,
    description: element("description").value.trim() || null,
    category_id: taskCategory.value
  };
  const id = editingId;
  mutate(async () => {
    if (id === undefined) await createTask(task);
    else await updateTask(id, task);
    setEditor();
  }, id === undefined ? "Task added." : "Task updated.");
});

categoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = element("new-category").value.trim();
  if (!name) {
    setNotice("Enter a category name.", true);
    element("new-category").focus();
    return;
  }

  mutate(async () => {
    await createCategory(name);
    categoryForm.reset();
  }, "Category added.", true);
});

async function applyFilters() {
  retry.hidden = true;
  setNotice();
  try {
    await refreshTasks();
  } catch (error) {
    setNotice(error.message, true);
    retry.hidden = false;
  }
}

async function loadBoard() {
  if (busy) return;
  busy = true;
  retry.hidden = true;
  updateControls();
  setNotice("Loading the task board…");

  try {
    renderCategories(await getCategories());
    ready = true;
    await refreshTasks();
    setNotice();
  } catch (error) {
    setNotice(error.message, true);
    element("task-message").textContent = "Could not load the task board.";
    retry.hidden = false;
  } finally {
    busy = false;
    updateControls();
  }
}

element("cancel-edit").addEventListener("click", () => { setEditor(); element("title").focus(); });
categoryFilter.addEventListener("change", applyFilters);
statusFilter.addEventListener("change", applyFilters);
retry.addEventListener("click", loadBoard);
void loadBoard();

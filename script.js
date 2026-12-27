const STORAGE_KEY = "studyflow.tasks.v1";
let tasks = loadTasks();
let editingId = null;
let currentFilter = "all";

const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskCategory = document.getElementById("taskCategory");
const taskDueDate = document.getElementById("taskDueDate");
const formError = document.getElementById("formError");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    alert("Your browser could not save this task. Check available storage.");
  }
}
function openForm(task = null) {
  editingId = task ? task.id : null;
  document.getElementById("formHeading").textContent = task ? "Edit task" : "Add a new task";
  document.getElementById("saveButton").textContent = task ? "Update task" : "Save task";
  taskTitle.value = task ? task.title : "";
  taskCategory.value = task ? task.category : "Study";
  taskDueDate.value = task ? task.dueDate : "";
  formError.textContent = "";
  taskForm.classList.remove("hidden");
  taskTitle.focus();
  taskForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function closeForm() {
  taskForm.classList.add("hidden");
  editingId = null;
  formError.textContent = "";
}
function formatDueDate(value) {
  if (!value) return "No due date";
  const date = new Date(value + "T00:00:00");
  return "Due " + date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
function render() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = tasks.filter(task => {
    const matchesFilter = currentFilter === "all" ||
      (currentFilter === "pending" && !task.completed) ||
      (currentFilter === "completed" && task.completed);
    return matchesFilter && (task.title.toLowerCase().includes(query) || task.category.toLowerCase().includes(query));
  });

  document.getElementById("totalCount").textContent = tasks.length;
  document.getElementById("pendingCount").textContent = tasks.filter(t => !t.completed).length;
  document.getElementById("completedCount").textContent = tasks.filter(t => t.completed).length;
  taskList.innerHTML = "";

  visible.forEach(task => {
    const article = document.createElement("article");
    article.className = "task-item" + (task.completed ? " done" : "");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark " + task.title + " as completed");
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const info = document.createElement("div");
    info.className = "task-info";
    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = task.title;
    const meta = document.createElement("div");
    meta.className = "task-meta";
    const category = document.createElement("span");
    category.className = "category";
    category.textContent = task.category;
    meta.append(category, document.createTextNode(formatDueDate(task.dueDate)));
    info.append(title, meta);

    const actions = document.createElement("div");
    actions.className = "task-actions";
    const edit = document.createElement("button");
    edit.type = "button"; edit.textContent = "Edit";
    edit.setAttribute("aria-label", "Edit " + task.title);
    edit.addEventListener("click", () => openForm(task));
    const remove = document.createElement("button");
    remove.type = "button"; remove.textContent = "Delete";
    remove.setAttribute("aria-label", "Delete " + task.title);
    remove.addEventListener("click", () => deleteTask(task.id));
    actions.append(edit, remove);
    article.append(checkbox, info, actions);
    taskList.append(article);
  });

  emptyState.classList.toggle("hidden", visible.length > 0);
}
function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  saveTasks(); render();
}
function deleteTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task || !confirm(`Delete "${task.title}"?`)) return;
  tasks = tasks.filter(item => item.id !== id);
  saveTasks(); render();
}
taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const title = taskTitle.value.trim();
  if (!title) { formError.textContent = "Please enter a task title."; taskTitle.focus(); return; }
  if (editingId) {
    tasks = tasks.map(task => task.id === editingId ? { ...task, title, category: taskCategory.value, dueDate: taskDueDate.value } : task);
  } else {
    tasks.unshift({ id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())), title, category: taskCategory.value, dueDate: taskDueDate.value, completed: false, createdAt: new Date().toISOString() });
  }
  saveTasks(); closeForm(); render();
});
document.getElementById("openFormButton").addEventListener("click", () => openForm());
document.getElementById("emptyAddButton").addEventListener("click", () => openForm());
document.getElementById("closeFormButton").addEventListener("click", closeForm);
document.getElementById("cancelButton").addEventListener("click", closeForm);
searchInput.addEventListener("input", render);
filterSelect.addEventListener("change", () => { currentFilter = filterSelect.value; updateNav(); render(); });
document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => {
  currentFilter = button.dataset.filter;
  filterSelect.value = currentFilter;
  updateNav(); render();
}));
function updateNav() {
  document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.filter === currentFilter));
}
document.getElementById("todayDate").textContent = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
render();

// Smart Study Planner: stores task data, theme, and streak progress in localStorage.
const STORAGE_KEYS = {
  tasks: "smartStudyPlanner.tasks",
  theme: "smartStudyPlanner.theme",
  streak: "smartStudyPlanner.streak"
};

const quotes = [
  "Small steps every day create big academic wins.",
  "Focus on one topic, one page, one problem at a time.",
  "Your future self will thank you for today's discipline.",
  "Consistency beats cramming when the syllabus gets serious.",
  "Done is better than delayed. Start the next task now.",
  "Every revision session turns confusion into confidence."
];

const elements = {
  body: document.body,
  navMenuBtn: document.getElementById("navMenuBtn"),
  navLinks: document.getElementById("navLinks"),
  themeToggle: document.getElementById("themeToggle"),
  taskForm: document.getElementById("taskForm"),
  taskId: document.getElementById("taskId"),
  taskTitle: document.getElementById("taskTitle"),
  taskSubject: document.getElementById("taskSubject"),
  taskDueDate: document.getElementById("taskDueDate"),
  taskPriority: document.getElementById("taskPriority"),
  formError: document.getElementById("formError"),
  formTitle: document.getElementById("formTitle"),
  submitTaskBtn: document.getElementById("submitTaskBtn"),
  cancelEditBtn: document.getElementById("cancelEditBtn"),
  searchInput: document.getElementById("searchInput"),
  subjectFilter: document.getElementById("subjectFilter"),
  priorityFilter: document.getElementById("priorityFilter"),
  statusFilter: document.getElementById("statusFilter"),
  taskList: document.getElementById("taskList"),
  totalTasks: document.getElementById("totalTasks"),
  completedTasks: document.getElementById("completedTasks"),
  pendingTasks: document.getElementById("pendingTasks"),
  progressPercent: document.getElementById("progressPercent"),
  progressCircle: document.getElementById("progressCircle"),
  streakCount: document.getElementById("streakCount"),
  todayTasks: document.getElementById("todayTasks"),
  upcomingTasks: document.getElementById("upcomingTasks"),
  subjectStats: document.getElementById("subjectStats"),
  quoteText: document.getElementById("quoteText"),
  newQuoteBtn: document.getElementById("newQuoteBtn"),
  timerMode: document.getElementById("timerMode"),
  timerDisplay: document.getElementById("timerDisplay"),
  startTimerBtn: document.getElementById("startTimerBtn"),
  resetTimerBtn: document.getElementById("resetTimerBtn"),
  switchModeBtn: document.getElementById("switchModeBtn")
};

let tasks = [];
let timer = {
  isRunning: false,
  isFocusMode: true,
  remainingSeconds: 25 * 60,
  intervalId: null
};

function getTodayString() {
  return toDateInputValue(new Date());
}

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function loadTasks() {
  tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.tasks)) || [];
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
}

function loadTheme() {
  const theme = localStorage.getItem(STORAGE_KEYS.theme);
  if (theme === "dark") {
    elements.body.classList.add("dark-mode");
    elements.themeToggle.querySelector(".toggle-text").textContent = "Light";
    elements.themeToggle.querySelector(".toggle-icon").textContent = "LM";
  }
}

function saveTheme() {
  const isDark = elements.body.classList.toggle("dark-mode");
  localStorage.setItem(STORAGE_KEYS.theme, isDark ? "dark" : "light");
  elements.themeToggle.querySelector(".toggle-text").textContent = isDark ? "Light" : "Dark";
  elements.themeToggle.querySelector(".toggle-icon").textContent = isDark ? "LM" : "DM";
}

function updateStreak() {
  const streak = JSON.parse(localStorage.getItem(STORAGE_KEYS.streak)) || {
    count: 0,
    lastCompletedDate: ""
  };

  elements.streakCount.textContent = streak.count;
}

function recordStudyStreak() {
  const today = getTodayString();
  const streak = JSON.parse(localStorage.getItem(STORAGE_KEYS.streak)) || {
    count: 0,
    lastCompletedDate: ""
  };

  if (streak.lastCompletedDate === today) {
    updateStreak();
    return;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayString = toDateInputValue(yesterday);

  streak.count = streak.lastCompletedDate === yesterdayString ? streak.count + 1 : 1;
  streak.lastCompletedDate = today;
  localStorage.setItem(STORAGE_KEYS.streak, JSON.stringify(streak));
  updateStreak();
}

function resetForm() {
  elements.taskForm.reset();
  elements.taskId.value = "";
  elements.taskPriority.value = "Medium";
  elements.formTitle.textContent = "Add Study Task";
  elements.submitTaskBtn.textContent = "Add Task";
  elements.cancelEditBtn.hidden = true;
  elements.formError.textContent = "";
}

function validateTask(title, subject, dueDate) {
  if (!title || !subject || !dueDate) {
    elements.formError.textContent = "Please fill task title, subject, and due date.";
    return false;
  }

  elements.formError.textContent = "";
  return true;
}

function createTaskFromForm() {
  return {
    id: elements.taskId.value || createTaskId(),
    title: elements.taskTitle.value.trim(),
    subject: elements.taskSubject.value.trim(),
    dueDate: elements.taskDueDate.value,
    priority: elements.taskPriority.value,
    completed: false,
    createdAt: new Date().toISOString()
  };
}

function createTaskId() {
  // randomUUID is modern and clean; the fallback keeps the app working in older browsers.
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return `task-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function handleTaskSubmit(event) {
  event.preventDefault();

  const formTask = createTaskFromForm();
  if (!validateTask(formTask.title, formTask.subject, formTask.dueDate)) return;

  if (elements.taskId.value) {
    tasks = tasks.map((task) => {
      if (task.id !== formTask.id) return task;
      return { ...task, ...formTask, completed: task.completed, createdAt: task.createdAt };
    });
  } else {
    tasks.push(formTask);
  }

  saveTasks();
  resetForm();
  renderApp();
}

function editTask(taskId) {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;

  elements.taskId.value = task.id;
  elements.taskTitle.value = task.title;
  elements.taskSubject.value = task.subject;
  elements.taskDueDate.value = task.dueDate;
  elements.taskPriority.value = task.priority;
  elements.formTitle.textContent = "Edit Study Task";
  elements.submitTaskBtn.textContent = "Update Task";
  elements.cancelEditBtn.hidden = false;
  elements.taskTitle.focus();
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasks();
  renderApp();
}

function toggleTaskCompletion(taskId) {
  tasks = tasks.map((task) => {
    if (task.id !== taskId) return task;
    const completed = !task.completed;
    if (completed) recordStudyStreak();
    return { ...task, completed };
  });

  saveTasks();
  renderApp();
}

function getFilteredTasks() {
  const searchTerm = elements.searchInput.value.trim().toLowerCase();
  const subject = elements.subjectFilter.value;
  const priority = elements.priorityFilter.value;
  const status = elements.statusFilter.value;

  return tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm) ||
      task.subject.toLowerCase().includes(searchTerm);
    const matchesSubject = subject === "All" || task.subject === subject;
    const matchesPriority = priority === "All" || task.priority === priority;
    const matchesStatus =
      status === "All" ||
      (status === "Completed" && task.completed) ||
      (status === "Pending" && !task.completed);

    return matchesSearch && matchesSubject && matchesPriority && matchesStatus;
  });
}

function formatDate(dateString) {
  return parseDateInput(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function parseDateInput(dateString) {
  // Date inputs return yyyy-mm-dd; this parser keeps comparisons in local time.
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function renderTasks() {
  const filteredTasks = getFilteredTasks().sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return parseDateInput(a.dueDate) - parseDateInput(b.dueDate);
  });

  if (!filteredTasks.length) {
    elements.taskList.innerHTML = '<div class="empty-state">No tasks found. Add a study task to begin.</div>';
    return;
  }

  elements.taskList.innerHTML = filteredTasks
    .map((task) => `
      <article class="task-item ${task.completed ? "completed" : ""}">
        <input
          class="task-check"
          type="checkbox"
          ${task.completed ? "checked" : ""}
          aria-label="Toggle task completion"
          data-action="toggle"
          data-id="${task.id}"
        >
        <div>
          <h3 class="task-title">${escapeHtml(task.title)}</h3>
          <div class="task-meta">
            <span class="chip">${escapeHtml(task.subject)}</span>
            <span class="chip">Due ${formatDate(task.dueDate)}</span>
            <span class="chip priority-${task.priority.toLowerCase()}">${task.priority}</span>
            <span class="chip">${task.completed ? "Completed" : "Pending"}</span>
          </div>
        </div>
        <div class="task-actions">
          <button class="icon-btn" type="button" title="Edit task" data-action="edit" data-id="${task.id}">E</button>
          <button class="icon-btn delete-btn" type="button" title="Delete task" data-action="delete" data-id="${task.id}">X</button>
        </div>
      </article>
    `)
    .join("");
}

function renderSubjectFilter() {
  const currentValue = elements.subjectFilter.value;
  const subjects = [...new Set(tasks.map((task) => task.subject))].sort();

  elements.subjectFilter.innerHTML = '<option value="All">All Subjects</option>';
  subjects.forEach((subject) => {
    const option = document.createElement("option");
    option.value = subject;
    option.textContent = subject;
    elements.subjectFilter.appendChild(option);
  });

  elements.subjectFilter.value = subjects.includes(currentValue) ? currentValue : "All";
}

function updateDashboard() {
  const completed = tasks.filter((task) => task.completed).length;
  const pending = tasks.length - completed;
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const offset = 364.4 - (364.4 * percent) / 100;

  elements.totalTasks.textContent = tasks.length;
  elements.completedTasks.textContent = completed;
  elements.pendingTasks.textContent = pending;
  elements.progressPercent.textContent = `${percent}%`;
  elements.progressCircle.style.strokeDashoffset = offset;
}

function renderMiniList(container, list, emptyText) {
  if (!list.length) {
    container.innerHTML = `<div class="empty-state">${emptyText}</div>`;
    return;
  }

  container.innerHTML = list
    .map((task) => `
      <div class="mini-item">
        <strong>${escapeHtml(task.title)}</strong>
        <span>${escapeHtml(task.subject)} - ${formatDate(task.dueDate)}</span>
      </div>
    `)
    .join("");
}

function updateStudySections() {
  const today = getTodayString();
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  const todayDate = parseDateInput(today);

  const todayList = tasks.filter((task) => task.dueDate === today && !task.completed);
  const upcomingList = tasks
    .filter((task) => {
      const dueDate = parseDateInput(task.dueDate);
      return dueDate > todayDate && dueDate <= nextWeek && !task.completed;
    })
    .sort((a, b) => parseDateInput(a.dueDate) - parseDateInput(b.dueDate));

  renderMiniList(elements.todayTasks, todayList, "No pending tasks due today.");
  renderMiniList(elements.upcomingTasks, upcomingList, "No upcoming deadlines in the next week.");
  renderSubjectStats();
}

function renderSubjectStats() {
  const stats = tasks.reduce((accumulator, task) => {
    accumulator[task.subject] = accumulator[task.subject] || { total: 0, completed: 0 };
    accumulator[task.subject].total += 1;
    if (task.completed) accumulator[task.subject].completed += 1;
    return accumulator;
  }, {});

  const rows = Object.entries(stats);
  if (!rows.length) {
    elements.subjectStats.innerHTML = '<div class="empty-state">Subject statistics will appear after adding tasks.</div>';
    return;
  }

  elements.subjectStats.innerHTML = rows
    .map(([subject, value]) => {
      const percent = Math.round((value.completed / value.total) * 100);
      return `
        <div class="subject-row">
          <strong>${escapeHtml(subject)}</strong>
          <span>${value.completed}/${value.total} done - ${percent}%</span>
        </div>
      `;
    })
    .join("");
}

function renderApp() {
  renderSubjectFilter();
  renderTasks();
  updateDashboard();
  updateStudySections();
  updateStreak();
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function showRandomQuote() {
  const currentQuote = elements.quoteText.textContent;
  let quote = currentQuote;

  while (quote === currentQuote && quotes.length > 1) {
    quote = quotes[Math.floor(Math.random() * quotes.length)];
  }

  elements.quoteText.textContent = quote;
}

function setTimerMode(isFocusMode) {
  timer.isFocusMode = isFocusMode;
  timer.remainingSeconds = isFocusMode ? 25 * 60 : 5 * 60;
  timer.isRunning = false;
  clearInterval(timer.intervalId);
  elements.startTimerBtn.textContent = "Start";
  elements.timerMode.textContent = isFocusMode ? "Focus Session" : "Short Break";
  elements.switchModeBtn.textContent = isFocusMode ? "Break" : "Focus";
  updateTimerDisplay();
}

function updateTimerDisplay() {
  const minutes = String(Math.floor(timer.remainingSeconds / 60)).padStart(2, "0");
  const seconds = String(timer.remainingSeconds % 60).padStart(2, "0");
  elements.timerDisplay.textContent = `${minutes}:${seconds}`;
}

function toggleTimer() {
  if (timer.isRunning) {
    clearInterval(timer.intervalId);
    timer.isRunning = false;
    elements.startTimerBtn.textContent = "Start";
    return;
  }

  timer.isRunning = true;
  elements.startTimerBtn.textContent = "Pause";
  timer.intervalId = setInterval(() => {
    timer.remainingSeconds -= 1;
    updateTimerDisplay();

    if (timer.remainingSeconds <= 0) {
      setTimerMode(!timer.isFocusMode);
    }
  }, 1000);
}

function bindEvents() {
  elements.taskForm.addEventListener("submit", handleTaskSubmit);
  elements.cancelEditBtn.addEventListener("click", resetForm);
  elements.themeToggle.addEventListener("click", saveTheme);
  elements.newQuoteBtn.addEventListener("click", showRandomQuote);
  elements.startTimerBtn.addEventListener("click", toggleTimer);
  elements.resetTimerBtn.addEventListener("click", () => setTimerMode(timer.isFocusMode));
  elements.switchModeBtn.addEventListener("click", () => setTimerMode(!timer.isFocusMode));

  elements.navMenuBtn.addEventListener("click", () => {
    const isOpen = elements.navLinks.classList.toggle("open");
    elements.navMenuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  [elements.searchInput, elements.subjectFilter, elements.priorityFilter, elements.statusFilter].forEach((input) => {
    input.addEventListener("input", renderTasks);
    input.addEventListener("change", renderTasks);
  });

  elements.taskList.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");
    if (!target) return;

    const action = target.dataset.action;
    const taskId = target.dataset.id;

    if (action === "toggle") toggleTaskCompletion(taskId);
    if (action === "edit") editTask(taskId);
    if (action === "delete") deleteTask(taskId);
  });
}

function init() {
  loadTheme();
  loadTasks();
  bindEvents();
  renderApp();
  updateTimerDisplay();
}

init();

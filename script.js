let dateField = document.getElementById("date");

let taskInput = document.getElementById("taskInput");
let inputText = "";
let addTaskBtn = document.getElementById("addTaskBtn");
let taskList = document.getElementById("taskList");
let themeToggle = document.getElementById("themeToggle");
let filterButtons = document.querySelectorAll(".filter-btn");
let currentFilter = "all";

let timerDisplay = document.getElementById("time");
let timerStartBtn = document.getElementById("start");
let timerPauseBtn = document.getElementById("pause");
let timerResetBtn = document.getElementById("reset");

let totalSeconds = 25 * 60;
let remainingSeconds = totalSeconds;
let timeInterval = null;

let quote = document.querySelector(".quote p");

let editingTaskId = null;

async function getRandomQuote() {
  try {
    const res = await fetch("https://api.quotable.io/random");
    const data = await res.json();

    quote.innerText = `"${data.content}"`;
    // console.log(data);
  } catch (error) {
    console.log(error);
  }
}

function updateTimer() {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  timerDisplay.innerText = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
timerStartBtn.addEventListener("click", (e) => {
  if (timeInterval) return;

  timeInterval = setInterval(() => {
    remainingSeconds--;

    if (remainingSeconds <= 0) {
      clearInterval(timeInterval);
      timeInterval = null;
    }
    updateTimer();
  }, 1000);
});

timerPauseBtn.addEventListener("click", () => {
  clearInterval(timeInterval);
  timeInterval = null;
});
timerResetBtn.addEventListener("click", () => {
  clearInterval(timeInterval);
  timeInterval = null;
  remainingSeconds = totalSeconds;
  updateTimer();
});

let tasks = [];
tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function renderTasks() {
  taskList.innerHTML = "";
  const filteredTask = getFilteredTasks();

  filteredTask.forEach((task) => {
    let taskDiv = document.createElement("div");
    taskDiv.classList.add("task");

    let title = document.createElement("span");
    title.innerText = task.title;

    let taskSideDiv = document.createElement("div");
    taskSideDiv.classList.add("taskSideDiv");

    let taskEditBtn = document.createElement("button");
    taskEditBtn.innerText = "Edit";
    taskEditBtn.classList.add("edit-btn");
    taskEditBtn.dataset.id = task.id;

    let checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.classList.add("completed-checkbox");
    checkbox.dataset.title = title;
    checkbox.dataset.id = task.id;
    checkbox.checked = task.isCompleted;

    if (task.isCompleted) {
      title.style.textDecoration = "line-through";
      title.style.opacity = 0.6;
    }

    let taskDivDltBtn = document.createElement("button");
    taskDivDltBtn.innerText = "Delete";
    taskDivDltBtn.classList.add("delete-btn");
    taskDivDltBtn.dataset.id = task.id;
    taskDiv.append(title, taskSideDiv);
    taskSideDiv.append(checkbox, taskEditBtn, taskDivDltBtn);
    taskList.append(taskDiv);
  });
}
window.addEventListener("load", (e) => {
  const date = new Date();
  dateField.innerText = date.toDateString();
  renderTasks();
  getRandomQuote();
});

taskInput.addEventListener("input", (e) => {
  inputText = e.target.value;
});

addTaskBtn.addEventListener("click", (e) => {
  e.preventDefault();
  console.log("submited");
  if (!taskInput.value.trim()) return;

  if (editingTaskId) {
    const task = tasks.find((task) => task.id === editingTaskId);
    if (task) {
      task.title = taskInput.value.trim();
      editingTaskId = null;
    }
  } else {
    let task = {
      id: crypto.randomUUID(),
      title: inputText.trim(),
      isCompleted: false,
    };
    tasks.push(task);
    console.log(tasks);
  }
  localStorage.setItem("tasks", JSON.stringify(tasks));
  taskInput.value = "";
  inputText = "";
  renderTasks();
});

taskList.addEventListener("click", (e) => {
  if (e.target.classList.contains("edit-btn")) {
    let id = e.target.dataset.id;
    // console.log(id);

    const task = tasks.find((task) => task.id === id);
    if (task) {
      taskInput.value = task.title;
      editingTaskId = id;
    }
  }

  if (e.target.classList.contains("completed-checkbox")) {
    let id = e.target.dataset.id;
    // console.log(id);

    const task = tasks.find((task) => task.id === id);
    if (task) {
      task.isCompleted = e.target.checked;
      //   console.log(task.isCompleted);
      localStorage.setItem("tasks", JSON.stringify(tasks));
      renderTasks();
    }
  }
  if (e.target.classList.contains("delete-btn")) {
    let id = e.target.dataset.id;
    // console.log(id);

    tasks = tasks.filter((task) => task.id !== id);

    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderTasks();
  }
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    btn.classList.add("active");

    const text = btn.innerText.toLowerCase();

    if (text.includes("completed")) currentFilter = "completed";
    else if (text.includes("pending")) currentFilter = "pending";
    else currentFilter = "all";
    renderTasks();
  });
});

function getFilteredTasks() {
  if (currentFilter === "completed") {
    return tasks.filter((task) => task.isCompleted);
  }
  if (currentFilter === "pending") {
    return tasks.filter((task) => !task.isCompleted);
  }
  return tasks;
}

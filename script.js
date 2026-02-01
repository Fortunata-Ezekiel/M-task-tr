// ===== LOGIN & REGISTER SYSTEM =====
let currentUser = localStorage.getItem("currentUser");

function showLoginModal() {
  document.getElementById("loginModal").style.display = "flex";
}
function hideLoginModal() {
  document.getElementById("loginModal").style.display = "none";
}
function loginUser() {
  const name = document.getElementById("loginName").value.trim();
  if (name === "") {
    alert("Enter username");
    return;
  }
  currentUser = name;
  localStorage.setItem("currentUser", currentUser);
  document.getElementById("username").innerText = currentUser;
  hideLoginModal();
  loadTasks();
}

// Logout
document.getElementById("logoutBtn").onclick = () => {
  localStorage.removeItem("currentUser");
  location.reload();
};

// Show login modal if no user
if (!currentUser) {
  showLoginModal();
} else {
  document.getElementById("username").innerText = currentUser;
}

// ===== TASK MANAGEMENT =====
const stages = ["features", "in-progress", "testing", "done"];
let editTask = null;

// Get tasks for current user
function getUserTasks() {
  return JSON.parse(localStorage.getItem("tasks_" + currentUser)) || [];
}
function saveUserTasks(tasks) {
  localStorage.setItem("tasks_" + currentUser, JSON.stringify(tasks));
}

// CREATE TASK ELEMENT
function createTaskElement(task) {
  const div = document.createElement("div");
  div.className = "task";
  div.dataset.stage = task.stage;
  div.dataset.filename = task.file;
  div.innerHTML = `
    <strong>${task.name}</strong> (${task.priority})<br>
    <small>${task.desc}</small><br>
    <small>Due: ${task.due}</small><br>
    <small>File: ${task.file}</small><br>
    <div>
      <button class="move-back">← Back</button>
      <button class="move-forward">Forward →</button>
      <button class="edit-btn">Edit</button>
      ${task.file !== "No file" ? '<button class="download-btn">Download</button>' : ""}
      <button class="delete-btn">Delete</button>
    </div>
  `;
  div.querySelector(".move-forward").onclick = () => moveTask(div, 1);
  div.querySelector(".move-back").onclick = () => moveTask(div, -1);
  div.querySelector(".delete-btn").onclick = () => {
    div.remove();
    saveAllTasks();
    updateCounts();
  };
  div.querySelector(".edit-btn").onclick = () => openEditModal(div);
  const downloadBtn = div.querySelector(".download-btn");
  if (downloadBtn) downloadBtn.onclick = () => alert(`Download ${task.file}`);
  return div;
}

// LOAD TASKS
function loadTasks() {
  if (!currentUser) return;
  const tasks = getUserTasks();
  stages.forEach((s) => (document.getElementById(s).innerHTML = ""));
  tasks.forEach((t) =>
    document.getElementById(t.stage).appendChild(createTaskElement(t)),
  );
  updateCounts();
}

// SAVE ALL TASKS
function saveAllTasks() {
  let tasks = [];
  document.querySelectorAll(".task").forEach((el) => {
    tasks.push({
      name: el.querySelector("strong").innerText,
      desc: el.querySelectorAll("small")[0].innerText,
      due: el.querySelectorAll("small")[1].innerText.replace("Due: ", ""),
      priority: el
        .querySelector("strong")
        .nextSibling.textContent.replace(/[()]/g, "")
        .trim(),
      file: el.dataset.filename,
      stage: el.dataset.stage,
    });
  });
  saveUserTasks(tasks);
}

// MOVE TASK
function moveTask(el, step) {
  let idx = stages.indexOf(el.dataset.stage);
  let newIdx = idx + step;
  if (newIdx >= 0 && newIdx < stages.length) {
    el.dataset.stage = stages[newIdx];
    document.getElementById(stages[newIdx]).appendChild(el);
    saveAllTasks();
    updateCounts();
  }
}

// SUBMIT TASK
document.getElementById("submit-task-btn").onclick = () => {
  const name = document.getElementById("task-name").value.trim();
  const desc = document.getElementById("task-desc").value.trim();
  const due = document.getElementById("due-date").value || "N/A";
  const priority = document.getElementById("priority").value;
  const fileInput = document.getElementById("file");
  const file = fileInput.files.length > 0 ? fileInput.files[0].name : "No file";
  if (!name || !desc) {
    alert("Fill all fields!");
    return;
  }
  const task = { name, desc, due, priority, file, stage: "features" };
  document.getElementById("features").appendChild(createTaskElement(task));
  clearForm();
  saveAllTasks();
  updateCounts();
};

// CLEAR FORM
function clearForm() {
  document.getElementById("task-name").value = "";
  document.getElementById("task-desc").value = "";
  document.getElementById("due-date").value = "";
  document.getElementById("priority").value = "Medium";
  document.getElementById("file").value = "";
}

// UPDATE COUNTERS
function updateCounts() {
  document.getElementById("totalCount").innerText =
    document.querySelectorAll(".task").length;
  document.getElementById("featureCount").innerText =
    document.querySelectorAll("#features .task").length;
  document.getElementById("progressCount").innerText =
    document.querySelectorAll("#in-progress .task").length;
  document.getElementById("doneCount").innerText =
    document.querySelectorAll("#done .task").length;
}

// EDIT TASK
function openEditModal(el) {
  editTask = el;
  document.getElementById("edit-name").value =
    el.querySelector("strong").innerText;
  document.getElementById("edit-desc").value =
    el.querySelectorAll("small")[0].innerText;
  const dueText = el
    .querySelectorAll("small")[1]
    .innerText.replace("Due: ", "");
  document.getElementById("edit-date").value = dueText === "N/A" ? "" : dueText;
  const pr = el
    .querySelector("strong")
    .nextSibling.textContent.replace(/[()]/g, "")
    .trim();
  document.getElementById("edit-priority").value = pr;
  document.getElementById("editModal").style.display = "flex";
}
document.getElementById("save-edit-btn").onclick = () => {
  if (editTask) {
    editTask.querySelector("strong").innerText =
      document.getElementById("edit-name").value;
    editTask.querySelectorAll("small")[0].innerText =
      document.getElementById("edit-desc").value;
    const dueVal = document.getElementById("edit-date").value || "N/A";
    editTask.querySelectorAll("small")[1].innerText = "Due: " + dueVal;
    editTask.querySelector("strong").nextSibling.textContent =
      ` (${document.getElementById("edit-priority").value})`;
    editTask = null;
    document.getElementById("editModal").style.display = "none";
    saveAllTasks();
    updateCounts();
  }
};

// HISTORY & NOTIFICATIONS
document.getElementById("historyBtn").onclick = () => {
  const panel = document.getElementById("historyPanel");
  const list = document.getElementById("historyList");
  list.innerHTML = "";
  const doneTasks = document.querySelectorAll("#done .task");
  if (doneTasks.length === 0) list.innerHTML = "<p>No completed tasks</p>";
  else
    doneTasks.forEach(
      (t) =>
        (list.innerHTML += `<p>✔ ${t.querySelector("strong").innerText} (Due:${t.querySelectorAll("small")[1].innerText.replace("Due: ", "")})</p>`),
    );
  panel.style.display = "flex";
};
document.getElementById("notifyBtn").onclick = () => {
  const today = new Date().toISOString().split("T")[0];
  const panel = document.getElementById("notificationModal");
  const list = document.getElementById("notificationList");
  list.innerHTML = "";
  document.querySelectorAll(".task").forEach((t) => {
    const dueText = t
      .querySelectorAll("small")[1]
      .innerText.replace("Due: ", "");
    if (dueText !== "N/A" && dueText <= today && t.dataset.stage !== "done") {
      list.innerHTML += `<p>⚠ Deadline passed: ${t.querySelector("strong").innerText}</p>`;
    }
  });
  if (list.innerHTML === "") list.innerHTML = "<p>No deadlines due</p>";
  panel.style.display = "flex";
};

// CLOSE MODALS ON OUTSIDE CLICK
document.querySelectorAll(".modal").forEach((m) => {
  m.onclick = (e) => {
    if (e.target === m) m.style.display = "none";
  };
});

// LOGIN BUTTON
document.getElementById("loginBtn").onclick = loginUser;

// LOAD TASKS ON PAGE LOAD
if (currentUser) loadTasks();

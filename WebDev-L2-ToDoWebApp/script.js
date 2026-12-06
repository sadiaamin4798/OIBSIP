
// =====================================
// ELEMENT SELECTION
// =====================================

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");

const pendingList = document.getElementById("pending-list");
const completedList = document.getElementById("completed-list");

const pendingCount = document.getElementById("pending-count");
const completedCount = document.getElementById("completed-count");

const pendingEmpty = document.getElementById("pending-empty");
const completedEmpty = document.getElementById("completed-empty");

const progressRing = document.getElementById("progress-ring");
const progressPercent = document.getElementById("progress-percent");
const progressMessage = document.getElementById("progress-message");


// =====================================
// LOAD SAVED TASKS
// =====================================

let tasks = [];

try {
    const savedTasks = localStorage.getItem("taskFlowTasks");
    tasks = savedTasks ? JSON.parse(savedTasks) : [];

    if (!Array.isArray(tasks)) {
        tasks = [];
    }
} catch (error) {
    tasks = [];
}


// =====================================
// SAVE TASKS TO LOCAL STORAGE
// =====================================

function saveTasks() {
    localStorage.setItem("taskFlowTasks", JSON.stringify(tasks));
}


// =====================================
// FORMAT DATE AND TIME
// =====================================

function formatDate(date) {
    return new Date(date).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short"
    });
}


// =====================================
// ADD NEW TASK
// =====================================

taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (taskText === "") {
        return;
    }

    const newTask = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        text: taskText,
        completed: false,
        createdAt: new Date().toISOString(),
        completedAt: null
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();

    taskForm.reset();
    taskInput.focus();
});


// =====================================
// DISPLAY ALL TASKS
// =====================================

function renderTasks() {

    pendingList.innerHTML = "";
    completedList.innerHTML = "";

    const pendingTasks = tasks.filter(task => !task.completed);
    const completedTasks = tasks.filter(task => task.completed);

    pendingTasks.forEach(task => {
        pendingList.appendChild(createTaskElement(task));
    });

    completedTasks.forEach(task => {
        completedList.appendChild(createTaskElement(task));
    });

    updateInterface(pendingTasks.length, completedTasks.length);
}


// =====================================
// CREATE INDIVIDUAL TASK ELEMENT
// =====================================

function createTaskElement(task) {

    const li = document.createElement("li");

    li.className = task.completed
        ? "task-item completed-task"
        : "task-item";

    li.dataset.id = task.id;

    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task complete");

    const content = document.createElement("div");
    content.className = "task-content";

    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = task.text;

    const timestamp = document.createElement("small");
    timestamp.className = "task-time";

    timestamp.textContent = "Added: " + formatDate(task.createdAt);

    if (task.completed && task.completedAt) {
        timestamp.textContent +=
            " • Completed: " + formatDate(task.completedAt);
    }

    content.appendChild(taskText);
    content.appendChild(timestamp);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    if (!task.completed) {

        const editButton = document.createElement("button");

        editButton.className = "action-button";
        editButton.dataset.action = "edit";
        editButton.textContent = "✎";
        editButton.title = "Edit task";
        editButton.setAttribute("aria-label", "Edit task");

        actions.appendChild(editButton);
    }

    const deleteButton = document.createElement("button");

    deleteButton.className = "action-button delete-button";
    deleteButton.dataset.action = "delete";
    deleteButton.textContent = "×";
    deleteButton.title = "Delete task";
    deleteButton.setAttribute("aria-label", "Delete task");

    actions.appendChild(deleteButton);

    li.appendChild(checkbox);
    li.appendChild(content);
    li.appendChild(actions);

    return li;
}


// =====================================
// UPDATE COUNTS AND EMPTY MESSAGES
// =====================================

function updateInterface(pending, completed) {

    pendingCount.textContent = pending;
    completedCount.textContent = completed;

    pendingEmpty.hidden = pending !== 0;
    completedEmpty.hidden = completed !== 0;

    const total = pending + completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    progressPercent.textContent = percentage + "%";

    progressRing.style.background =
        `conic-gradient(white ${percentage * 3.6}deg, rgba(255,255,255,0.25) 0deg)`;

    if (total === 0) {
        progressMessage.textContent = "Every small step matters.";
    } else if (percentage === 100) {
        progressMessage.textContent = "Amazing! All tasks completed.";
    } else {
        progressMessage.textContent =
            `${completed} of ${total} tasks completed. Keep going!`;
    }
}


// =====================================
// MARK TASK AS COMPLETE OR PENDING
// =====================================

function toggleTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    task.completed = !task.completed;

    task.completedAt = task.completed
        ? new Date().toISOString()
        : null;

    saveTasks();
    renderTasks();
}


// =====================================
// DELETE TASK
// =====================================

function deleteTask(id) {

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}


// =====================================
// EDIT TASK INLINE
// =====================================

function editTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    const li = document.querySelector(
        `.task-item[data-id="${id}"]`
    );

    if (!li) return;

    const content = li.querySelector(".task-content");

    content.innerHTML = "";

    const editInput = document.createElement("input");

    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = task.text;
    editInput.maxLength = 150;

    const editActions = document.createElement("div");
    editActions.className = "edit-actions";

    const saveButton = document.createElement("button");
    saveButton.className = "save-edit";
    saveButton.textContent = "Save";

    const cancelButton = document.createElement("button");
    cancelButton.className = "cancel-edit";
    cancelButton.textContent = "Cancel";

    editActions.appendChild(saveButton);
    editActions.appendChild(cancelButton);

    content.appendChild(editInput);
    content.appendChild(editActions);

    editInput.focus();

    function saveEdit() {

        const updatedText = editInput.value.trim();

        if (updatedText === "") {
            editInput.focus();
            return;
        }

        task.text = updatedText;

        saveTasks();
        renderTasks();
    }

    saveButton.addEventListener("click", saveEdit);

    editInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            saveEdit();
        }
    });

    cancelButton.addEventListener("click", renderTasks);
}


// =====================================
// HANDLE TASK CHECKBOXES
// =====================================

function handleCheckbox(event) {

    if (!event.target.classList.contains("task-check")) {
        return;
    }

    const li = event.target.closest(".task-item");

    toggleTask(li.dataset.id);
}

pendingList.addEventListener("change", handleCheckbox);
completedList.addEventListener("change", handleCheckbox);


// =====================================
// HANDLE EDIT AND DELETE BUTTONS
// =====================================

function handleTaskActions(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const li = button.closest(".task-item");

    if (!li) return;

    const id = li.dataset.id;

    if (button.dataset.action === "edit") {
        editTask(id);
    }

    if (button.dataset.action === "delete") {
        deleteTask(id);
    }
}

pendingList.addEventListener("click", handleTaskActions);
completedList.addEventListener("click", handleTaskActions);


// =====================================
// DISPLAY CURRENT DATE
// =====================================

document.getElementById("current-date").textContent =
    new Date().toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
    });


// =====================================
// INITIALIZE APPLICATION
// =====================================

renderTasks();

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const dueDateInput = document.getElementById("dueDate");
const priorityInput = document.getElementById("priority");
const categoryInput = document.getElementById("category");
const recurringInput = document.getElementById("recurring");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");
const message = document.getElementById("message");
const messageHistoryDiv = document.getElementById("messageHistory");

window.onload = () => {
    displayTasks();
    displayMessageHistory();
};

// ✅ Add Task
taskForm.addEventListener("submit", (e) => {
    e.preventDefault();

    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    const newTask = {
        id: Date.now(),
        title: taskInput.value.trim(),
        dueDate: dueDateInput.value,
        priority: priorityInput.value.toLowerCase(),
        category: categoryInput.value.toLowerCase(),
        recurring: recurringInput.value,
        completed: false
    };

    if (newTask.title === "") {
        showMessage("Please enter a task name.", "error");
        return;
    }

    tasks.push(newTask);
    localStorage.setItem("tasks", JSON.stringify(tasks));

    taskForm.reset();
    displayTasks();
    showMessage("✅ Task added successfully!", "success");
});

// ✅ Display Tasks
function displayTasks() {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    const searchText = (searchInput?.value || "").toLowerCase();
    const filterCat = (filterCategory?.value || "all").toLowerCase();

    taskList.innerHTML = "";

    tasks
        .filter(
            (task) =>
                (task.title || "").toLowerCase().includes(searchText) &&
                (filterCat === "all" || task.category === filterCat)
        )
        .forEach((task) => {
            const li = document.createElement("li");
            li.dataset.id = task.id;
            if (task.completed) li.classList.add("completed");

            li.innerHTML = `
        <span>
          ${task.title || "Untitled Task"} 
          <span class="priority-badge ${task.priority}">
            ${capitalize(task.priority)}
          </span> 
          <span class="category-badge ${task.category}">
            ${capitalize(task.category)}
          </span> 
          - Due: ${task.dueDate || "None"} 
          ${task.recurring !== "None" ? "[" + task.recurring + "]" : ""}
        </span>
        <div class="actions">
          <button class="completeBtn">${task.completed ? "Undo" : "Complete"}</button>
          <button class="deleteBtn">Delete</button>
        </div>
      `;

            // ✅ Complete Button
            li.querySelector(".completeBtn").addEventListener("click", () => {
                task.completed = !task.completed;
                saveTasks(tasks);
                displayTasks();
                showMessage(
                    task.completed ? "✅ Task marked complete." : "↩️ Task marked incomplete.",
                    "success"
                );
            });

            // ✅ Delete Button
            li.querySelector(".deleteBtn").addEventListener("click", () => {
                tasks = tasks.filter((t) => t.id !== task.id);
                saveTasks(tasks);
                displayTasks();
                showMessage("🗑️ Task deleted.", "success");
            });

            taskList.appendChild(li);
        });
}

// ✅ Save Tasks to Local Storage
function saveTasks(tasks) {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ✅ Show Message
function showMessage(text, type) {
    if (!message) return; // safety
    message.textContent = text;
    message.className = `message ${type}`;
    message.style.display = "block";
    setTimeout(() => {
        message.style.display = "none";
    }, 2500);

    // Save to message history
    let history = JSON.parse(localStorage.getItem("messageHistory")) || [];
    const timestamp = new Date().toLocaleTimeString();
    history.push({ text, type, time: timestamp });
    localStorage.setItem("messageHistory", JSON.stringify(history));

    displayMessageHistory();
}

// ✅ Display Message History
function displayMessageHistory() {
    if (!messageHistoryDiv) return;
    let history = JSON.parse(localStorage.getItem("messageHistory")) || [];
    messageHistoryDiv.innerHTML = "";
    history.slice(-10).forEach((item) => {
        const div = document.createElement("div");
        div.className = `history-item ${item.type}`;
        div.textContent = `[${item.time}] ${item.text}`;
        messageHistoryDiv.appendChild(div);
    });
}

// ✅ Search & Filter Events
searchInput?.addEventListener("input", displayTasks);
filterCategory?.addEventListener("change", displayTasks);

// ✅ Helper Function
function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
}

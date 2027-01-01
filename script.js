
//makes the tab visible and hides the other
function showTab(name, clicked) {
  for (const tab of document.querySelectorAll(".tab")) {
    tab.hidden = tab.id !== name;
  }
  for (const b of document.querySelectorAll("nav button")) {
    b.classList.toggle("active", b === clicked);
  }
}

//get user name and saves it 
let userName = localStorage.getItem("userName");
if (!userName) {
  userName = prompt("What's your name?");
  if (userName) localStorage.setItem("userName", userName);
}
const greeting = document.getElementById("greeting");
if (userName) {
  greeting.textContent = "Hello, " + userName +"!";
}

//streak count
//daysAgo = 0 is today, 1 is yesterday
function dateKey(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toDateString();
}

let tasks = JSON.parse(localStorage.getItem("tasks")) || ["Drink water"];
let editing = false;

const taskList = document.getElementById("taskList");
const editButton = document.getElementById("editButton");
const addArea = document.getElementById("addArea");

function render() {
    taskList.textContent = ""; //clear the old list
    for (let i=0; i<tasks.length; i++) {
        const row = document.createElement("div");
        const label = document.createElement("label");
        const box = document.createElement("input");
        box.type = "checkbox";
        label.append(box, " " + tasks[i]);
        row.append(label);

        if (editing) {
            const remove = document.createElement("button");
            remove.textContent = "Remove";
            remove.addEventListener("click", function() {
                tasks.splice(i, 1);
                localStorage.setItem("tasks", JSON.stringify(tasks));
                render();
            });
            row.append(remove);
        }
        taskList.append(row);
    }
}

editButton.addEventListener("click", function () {
    editing = !editing;
    addArea.hidden = !editing;
    editButton.textContent = editing ? "Done" : "✏️";
    render();
});

/**
 * Making the add button actually add something
 */
const addButton = document.getElementById("addButton");
addButton.addEventListener("click", function() {
    const text = document.getElementById("newTask").value.trim();
    if (!text) return;
    tasks.push(text);
    localStorage.setItem("tasks", JSON.stringify(tasks));
    document.getElementById("newTask").value = "";
    render();
})

render();

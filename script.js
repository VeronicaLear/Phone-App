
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

//streak count returns how many days in a row tasks done
//daysAgo = 0 is today, 1 is yesterday
function dateKey(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toDateString();
}

//streak
function UpdateStreak() {
    const streak = JSON.parse(localStorage.getItem("streak")) || { count: 0, last: ""};

    
    if (streak.last === dateKey(1)) {
        streak.count++;
        streak.last = dateKey(0);
    } else if (streak.last !== dateKey(0)) {
        streak.count = 1;
        streak.last = dateKey(0);
    }
    localStorage.setItem("streak", JSON.stringify(streak));

    document.getElementById("streakCount").textContent = streak.count;
}

let tasks = JSON.parse(localStorage.getItem("tasks")) || ["Drink water"];
let editing = false;

const taskList = document.getElementById("taskList");
const editButton = document.getElementById("editButton");
const addArea = document.getElementById("addArea");

function render() {
    
    UpdateStreak();
    taskList.textContent = ""; //clear the old list

    //today's checks, stored under the date today
    const checkKey = "checked" + dateKey(0);
    const checked = JSON.parse(localStorage.getItem(checkKey)) || {};

    //makes the checklist items
    for (let i=0; i<tasks.length; i++) {
        const row = document.createElement("div");
        const label = document.createElement("label");
        const box = document.createElement("input");
        box.type = "checkbox";
        box.checked = checked[tasks[i]] === true;
        box.addEventListener("change", function() {
            checked[tasks[i]] = box.checked;
            localStorage.setItem(checkKey, JSON.stringify(checked));
        });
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

//edit button for the checklist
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

//refreshes daily task list when you log on
document.addEventListener("visibilitychange", function() {
    if (!document.hidden) render();
});


let habits = JSON.parse(localStorage.getItem("habits")) || [];
const habitDialog = document.getElementById("habitDialog");
const habitFields = ["habitName", "rule1", "rule2", "rule3", "rule4"].map(id => document.getElementById(id));

//opens habit dialog
function openHabitDialog() {
    for (const field of habitFields) field.value = "";
    habitDialog.showModal();
};

//opens delete dialog if needed
function openDeleteDialog() {
    if (!habits.length) {
        return;
    } 
    renderDeleteList();
    document.getElementById("deleteDialog").showModal();
}
document.getElementById("newHabitButton").addEventListener("click", openHabitDialog);

document.getElementById("deleteHabit").addEventListener("click", openDeleteDialog);

document.getElementById("cancelHabit").addEventListener("click", function() {
    habitDialog.close();
});
document.getElementById("cancelDelete").addEventListener("click", function() {
    document.getElementById("deleteDialog").close();
});

//makes the delete list on the dialog
function renderDeleteList() {
    for (let i=0; i<habits.length; i++) {
        const btn = document.createElement("button");
        btn.textContent = habits[i].name;
        document.getElementById("deleteList").append(btn);
        btn.addEventListener("click", function() {
            habits.splice(i, 1);
            localStorage.setItem("habits", JSON.stringify(habits));
            renderHabits();
            document.getElementById("deleteDialog").close();
        });
    }
}

//save new habit
document.getElementById("saveHabit").addEventListener("click", function() {
    const [name, ...rules] = habitFields.map(field => field.value.trim());
    if (!name) return;
    habits.push({ name: name, start: dateKey(0), rules: rules, entries: {} });
    localStorage.setItem("habits", JSON.stringify(habits));
    selected = habits.length - 1;
    renderHabits();
    habitDialog.close();
});

/**
 * Cancels the color selection
 */
const colorDialog = document.getElementById("colorDialog");
const currentDate = document.getElementById("currentDate");
let pickedDate = "";

document.getElementById("cancelColor").addEventListener("click", function() {
    colorDialog.close();
});

document.getElementById("clearColor").addEventListener("click", function() {
    setDayColor(0);
});
document.getElementById("option1").addEventListener("click", function() {
    setDayColor(1);
});
document.getElementById("option2").addEventListener("click", function() {
    setDayColor(2);
});
document.getElementById("option3").addEventListener("click", function() {
    setDayColor(3);
});
document.getElementById("option4").addEventListener("click", function() {
    setDayColor(4);
});


//set color for a day 
function setDayColor(color) {
    const habit = habits[selected];
    if (color === 0) {
        delete habit.entries[pickedDate];
    } else {
        habit.entries[pickedDate] = color;
    }
    localStorage.setItem("habits", JSON.stringify(habits));
    colorDialog.close();
    renderHabits();
}


/**
 * Colors for the boxes
 */
const colors = ["#ebbb5a", "#1e21c5", "#5ee3c9", "#f52dbf" ];

/**
 * Render habits 
 * The big grid of it
 */
let selected = 0;
const habitTitle = document.getElementById("habitTitle");
const habitGrid = document.getElementById("habitGrid");
function renderHabits() {
    habitGrid.textContent = "";
    habitTitle.textContent = "";
    document.getElementById("newHabit").style.minHeight = habits.length ? "auto" : "60vh";
    renderTabs();
    document.getElementById("newHabit").hidden = habits.length > 0;

    if (habits.length === 0) return;

    const habit = habits[selected];
    habitTitle.textContent = habit.name;

    const start = new Date(habit.start);
    const today = new Date(dateKey(0));
    const days = Math.round((today - start) / 86400000) + 1;
    const rows = Math.ceil(days / 7);

    for (let row = rows - 1; row >= 0; row--) {
        for (let col = 0; col < 7; col++) {
            const n = row * 7 + col;
            const date = new Date(start);
            date.setDate(start.getDate() + n);

            const square = document.createElement("button");
            square.disabled = n >= days;
            if (date.toDateString() === dateKey(0)) square.classList.add("today");

            square.addEventListener("click", function() {
                pickedDate = date.toDateString();
                currentDate.textContent = pickedDate;
                const fallbacks = ["None","a little", "Most of it", "All of it"];
                for (let r=0; r<4; r++) {
                    document.getElementById("label"+(r+1)).textContent = habit.rules[r] || fallbacks[r];
                }
                colorDialog.showModal();
            });
            if (habit.entries[date.toDateString()]) {
                square.style.background = colors[habit.entries[date.toDateString()]-1];
            }
            habitGrid.append(square);
        }
    }
}

function renderTabs() {
    const habitTabs = document.getElementById("habitTabs");
    habitTabs.textContent = "";
    if (habits.length === 0) return;

    for (let i = 0; i < habits.length; i++) {
        const tab = document.createElement("button");
        tab.textContent = habits[i].name;
        if (i === selected) tab.classList.add("active");
        tab.addEventListener("click", function() {
            selected = i;
            renderHabits();
        });
        habitTabs.append(tab);
    }

    const add = document.createElement("button");
    add.textContent = "+";
    habitTabs.append(add);
    add.addEventListener("click", openHabitDialog);
    const del = document.createElement("button");
    del.textContent = "-";
    habitTabs.append(del);
    del.addEventListener("click", openDeleteDialog);
}


render();
UpdateStreak();
renderHabits();



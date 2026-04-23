document.addEventListener("DOMContentLoaded", function() {

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let subjects = JSON.parse(localStorage.getItem("subjects")) || [];
let schedule = JSON.parse(localStorage.getItem("schedule")) || {};

// ⭐ 旧データを新形式へ変換（超重要）
for (let day in schedule) {
  schedule[day] = schedule[day].map(item => {
    if (typeof item === "string") {
      return { subject: item, memo: "" };
    }
    return item;
  });
}

show();
showSubjects();
loadScheduleOptions();
showSchedule();

document.getElementById("date").value =
  new Date().toISOString().split("T")[0];

document.getElementById("scheduleBtn").onclick = addSchedule;

let select = document.getElementById("fromSchedule");
if (select) {
  select.onchange = function() {
    document.getElementById("subject").value = this.value;
  };
}

// 課題追加
function add() {
  let task = document.getElementById("task").value;
  let subject = document.getElementById("subject").value;
  let date = document.getElementById("date").value;
  let priority = document.getElementById("priority").value;

  if (!task) return;

  tasks.push({
    task,
    subject,
    date,
    priority: Number(priority),
    done: false
  });

  if (subject && !subjects.includes(subject)) {
    subjects.push(subject);
    localStorage.setItem("subjects", JSON.stringify(subjects));
    showSubjects();
  }

  localStorage.setItem("tasks", JSON.stringify(tasks));
  document.getElementById("task").value = "";

  show();
}

// 表示
function show() {
  let list = document.getElementById("list");
  list.innerHTML = "";

  tasks.sort((a, b) => {
    if (a.done !== b.done) return a.done - b.done;
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return b.priority - a.priority;
  });

  tasks.forEach((t, i) => {
    let li = document.createElement("li");

    let today = new Date();
    let deadline = new Date(t.date);
    let diff = (deadline - today) / (1000 * 60 * 60 * 24);

    let color = "black";
    if (diff <= 1) color = "red";
    else if (diff <= 3) color = "orange";

    let style = t.done
      ? "text-decoration:line-through;color:gray;"
      : "color:" + color;

    li.innerHTML = `
      <input type='checkbox' ${t.done ? "checked" : ""} onchange='toggle(${i})'>
      <span style="${style}">
      ${t.task}｜${t.subject}｜${t.date}｜優先度:${t.priority}
      </span>
      <button onclick='del(${i})'>削除</button>
    `;

    list.appendChild(li);
  });
}

function toggle(i) {
  tasks[i].done = !tasks[i].done;
  localStorage.setItem("tasks", JSON.stringify(tasks));
  show();
}

function del(i) {
  if (confirm("削除する？")) {
    tasks.splice(i, 1);
    localStorage.setItem("tasks", JSON.stringify(tasks));
    show();
  }
}

// 科目候補
function showSubjects() {
  let datalist = document.getElementById("subjects");
  datalist.innerHTML = "";

  subjects.forEach(s => {
    let option = document.createElement("option");
    option.value = s;
    datalist.appendChild(option);
  });
}

// 時間割追加（メモ対応）
function addSchedule() {
  let day = document.getElementById("day").value;
  let subject = document.getElementById("subject2").value;
  let memo = document.getElementById("memo").value;

  if (!subject) return;

  if (!schedule[day]) schedule[day] = [];

  schedule[day].push({
    subject,
    memo
  });

  localStorage.setItem("schedule", JSON.stringify(schedule));

  document.getElementById("subject2").value = "";
  document.getElementById("memo").value = "";

  loadScheduleOptions();
  showSchedule();
}

// セレクト更新（土曜追加）
function loadScheduleOptions() {
  let select = document.getElementById("fromSchedule");
  select.innerHTML = "<option value=''>時間割から選択</option>";

  let order = ["月", "火", "水", "木", "金", "土"];

  order.forEach(day => {
    if (schedule[day]) {
      schedule[day].forEach(item => {
        let option = document.createElement("option");
        option.value = item.subject;
        option.textContent = day + "：" + item.subject;
        select.appendChild(option);
      });
    }
  });
}

// 時間割表示
function showSchedule() {
  let container = document.getElementById("scheduleList");
  container.innerHTML = "";

  let order = ["月", "火", "水", "木", "金", "土"];

  order.forEach(day => {
    if (!schedule[day]) return;

    let title = document.createElement("h4");
    title.textContent = day;
    container.appendChild(title);

    let ul = document.createElement("ul");

    schedule[day].forEach((item, i) => {
      let li = document.createElement("li");
      li.innerHTML = `
        ${item.subject}
        <br>
        <small>${item.memo || "メモなし"}</small>
        <br>
        <button onclick="deleteSchedule('${day}', ${i})">削除</button>
      `;
      ul.appendChild(li);
    });

    container.appendChild(ul);
  });
}

// 削除
function deleteSchedule(day, index) {
  if (confirm("削除する？")) {
    schedule[day].splice(index, 1);

    if (schedule[day].length === 0) delete schedule[day];

    localStorage.setItem("schedule", JSON.stringify(schedule));

    showSchedule();
    loadScheduleOptions();
  }
}

// ----------------------
window.add = add;
window.toggle = toggle;
window.del = del;
window.deleteSchedule = deleteSchedule;

});
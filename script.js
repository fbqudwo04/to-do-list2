let todoList = document.querySelector("#todoList");
let input = document.querySelector("#todoInput");
let todoCount = document.querySelector("#todoCount");
let addButton = document.querySelector("#addButton");
let prioritySelect = document.querySelector("#prioritySelect");
let filterButtons = document.querySelectorAll(".filterButton");
let resetButton = document.querySelector("#resetButton");
let emptyMessage = document.querySelector("#emptyMessage");

let todos = [];
let currentFilter = "all";

// localStorage에 저장하기
function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

// 저장된 할 일 불러오기
function loadTodos() {
  let savedTodos = localStorage.getItem("todos");
  if (savedTodos === null) return;

  try {
    let data = JSON.parse(savedTodos);
    if (!Array.isArray(data)) return;

    todos = data.filter(function (todo) {
      return todo && typeof todo.text === "string";
    });

    // 기존 데이터에 우선순위가 없으면 보통으로 설정
    for (let i = 0; i < todos.length; i++) {
      if (!["높음", "보통", "낮음"].includes(todos[i].priority)) {
        todos[i].priority = "보통";
      }
      todos[i].completed = todos[i].completed === true;
    }
    saveTodos();
  } catch (error) {
    console.warn("저장된 데이터를 불러올 수 없습니다.", error);
  }
}

// 각 할 일에 완료 버튼, 우선순위, 삭제 버튼 붙이기
function setupTodoItem(item, todo) {
  let textButton = document.createElement("button");
  textButton.classList.add("todoText");
  textButton.textContent = todo.text;
  textButton.setAttribute("aria-pressed", String(todo.completed));

  let priorityBadge = document.createElement("span");
  priorityBadge.classList.add("priorityBadge");
  priorityBadge.textContent = todo.priority;

  if (todo.priority === "높음") {
    priorityBadge.classList.add("priorityHigh");
  } else if (todo.priority === "낮음") {
    priorityBadge.classList.add("priorityLow");
  } else {
    priorityBadge.classList.add("priorityNormal");
  }

  let deleteButton = document.createElement("button");
  deleteButton.classList.add("deleteButton");
  deleteButton.textContent = "삭제";
  deleteButton.setAttribute("aria-label", todo.text + " 삭제");

  if (todo.completed) {
    item.classList.add("completed");
  }
  item.append(textButton, priorityBadge, deleteButton);

  // 완료 상태 변경 후 저장 및 화면 갱신
  textButton.addEventListener("click", function () {
    todo.completed = !todo.completed;
    saveTodos();
    renderTodos();
  });

  // 선택한 할 일만 삭제
  deleteButton.addEventListener("click", function () {
    let index = todos.indexOf(todo);
    if (index !== -1) {
      todos.splice(index, 1);
      saveTodos();
      renderTodos();
    }
  });
}

// 전체 배열을 기준으로 개수 표시
function updateCount() {
  let total = todos.length;
  let completed = todos.filter(function (todo) {
    return todo.completed;
  }).length;
  todoCount.textContent = `전체 ${total}개 / 완료 ${completed}개`;
}

// 상태 필터 변경하기
function setFilter(filter) {
  currentFilter = filter;
  for (let i = 0; i < filterButtons.length; i++) {
    let selected = filterButtons[i].dataset.filter === filter;
    filterButtons[i].classList.toggle("active", selected);
    filterButtons[i].setAttribute("aria-pressed", String(selected));
  }
  renderTodos();
}

// 할 일 추가하기
function addTodo() {
  let text = input.value.trim();
  if (text === "") {
    alert("할 일을 입력하세요.");
    return;
  }
  let todo = {
    text: text,
    completed: false,
    priority: prioritySelect.value
  };
  todos.push(todo);
  input.value = "";
  prioritySelect.value = "보통";
  saveTodos();

  // 완료 탭에서 추가했다면 전체 탭에서 새 할 일 표시
  if (currentFilter === "completed") {
    setFilter("all");
  } else {
    renderTodos();
  }
  input.focus();
}

// 현재 필터에 맞는 할 일만 화면에 출력
function renderTodos() {
  todoList.textContent = "";
  let visibleTodos = todos.filter(function (todo) {
    if (currentFilter === "active") return !todo.completed;
    if (currentFilter === "completed") return todo.completed;
    return true;
  });

  for (let i = 0; i < visibleTodos.length; i++) {
    let newItem = document.createElement("li");
    setupTodoItem(newItem, visibleTodos[i]);
    todoList.append(newItem);
  }

  emptyMessage.hidden = visibleTodos.length !== 0;
  if (currentFilter === "active") {
    emptyMessage.textContent = "진행 중인 할 일이 없어요.";
  } else if (currentFilter === "completed") {
    emptyMessage.textContent = "완료한 할 일이 아직 없어요.";
  } else {
    emptyMessage.textContent = "아직 할 일이 없어요. 첫 할 일을 추가해 보세요!";
  }
  updateCount();
}

// 전체 초기화하기
function resetTodos() {
  let confirmed = confirm("모든 할 일을 삭제하시겠습니까?");
  if (!confirmed) return;

  todos = [];
  localStorage.removeItem("todos");
  setFilter("all");
}

// 버튼 및 키보드 이벤트 등록
addButton.addEventListener("click", addTodo);
input.addEventListener("keydown", function (event) {
  if (event.key === "Enter" && !event.isComposing) {
    addTodo();
  }
});

for (let i = 0; i < filterButtons.length; i++) {
  filterButtons[i].addEventListener("click", function () {
    setFilter(this.dataset.filter);
  });
}
resetButton.addEventListener("click", resetTodos);

// 페이지 시작 시 저장된 데이터 복원
loadTodos();
renderTodos();

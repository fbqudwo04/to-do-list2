let todoList = document.querySelector("#todoList");
let input = document.querySelector("#todoInput");
let todoCount = document.querySelector("#todoCount");
let addButton = document.querySelector("#addButton");

// 할 일 데이터를 관리하는 객체 배열
let todos = [];

// localStorage에 할 일 저장하기
function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

// localStorage에서 할 일 불러오기
function loadTodos() {
  let savedTodos = localStorage.getItem("todos");

  if (savedTodos !== null) {
    todos = JSON.parse(savedTodos);
  } else {
    // 저장된 데이터가 없으면 기존 HTML 목록 사용
    let initialItems = todoList.querySelectorAll("li");

    for (let i = 0; i < initialItems.length; i++) {
      todos.push({
        text: initialItems[i].textContent,
        completed: false
      });
    }
  }
}

// 각 할 일에 완료 기능과 삭제 버튼 붙이기
function setupTodoItem(item, todo) {
  let textButton = document.createElement("button");
  textButton.classList.add("todoText");
  textButton.textContent = todo.text;
  textButton.setAttribute("aria-pressed", String(todo.completed));

  let deleteButton = document.createElement("button");
  deleteButton.classList.add("deleteButton");
  deleteButton.textContent = "삭제";

  item.textContent = "";
  item.append(textButton, deleteButton);

  // 저장된 완료 상태 적용
  if (todo.completed) {
    item.classList.add("completed");
  }

  // 완료 상태 변경
  textButton.addEventListener("click", function () {
    let completed = item.classList.toggle("completed");

    todo.completed = completed;

    textButton.setAttribute("aria-pressed", String(completed));

    saveTodos();
    updateCount();
  });

  // 할 일 삭제
  deleteButton.addEventListener("click", function () {
    let index = todos.indexOf(todo);

    todos.splice(index, 1);
    item.remove();

    saveTodos();
    updateCount();
  });
}

// 전체 개수와 완료 개수 표시하기
function updateCount() {
  let total = todoList.querySelectorAll("li").length;
  let completed = todoList.querySelectorAll("li.completed").length;

  todoCount.textContent = `전체 ${total}개 / 완료 ${completed}개`;
}

// 할 일 추가 기능
function addTodo() {
  let text = input.value.trim();

  if (text === "") {
    alert("할 일을 입력하세요.");
    return;
  }

  // 새로운 할 일 객체 생성
  let todo = {
    text: text,
    completed: false
  };

  // 배열에 추가
  todos.push(todo);

  // 화면에 할 일 추가
  let newItem = document.createElement("li");

  setupTodoItem(newItem, todo);
  todoList.append(newItem);

  input.value = "";

  saveTodos();
  updateCount();
}

// 저장된 할 일을 화면에 출력하기
function renderTodos() {
  todoList.textContent = "";

  for (let i = 0; i < todos.length; i++) {
    let newItem = document.createElement("li");

    setupTodoItem(newItem, todos[i]);
    todoList.append(newItem);
  }

  updateCount();
}

// 추가 버튼 이벤트
addButton.addEventListener("click", addTodo);

// 페이지를 열었을 때 실행
loadTodos();
renderTodos();
saveTodos();

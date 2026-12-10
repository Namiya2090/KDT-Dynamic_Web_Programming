const todoForm = document.querySelector("#todo-form"); // 입력 폼
const todoInput = document.querySelector("#todo-input"); // 입력창
const inputLimit = document.querySelector("#input-limit"); // 입력 수 제한
const todoList = document.querySelector("#todo-list"); // 할 일 목록
const totalCount = document.querySelector("#total-count"); // 전체 할 일 항목 개수
const completedCount = document.querySelector("#completed-count"); // 완료 할 일 항목 개수
const STORAGE_KEY = "todo_vanilla_v1:items"; // 로컬 저장소 키
const SVG_NS = "http://www.w3.org/2000/svg";

/* ------------------------------ */

// 입력 수 제한 업데이트 함수
function updateInputLimit() {
  inputLimit.textContent = `${todoInput.value.length}/${todoInput.maxLength}자`;
}

// 할 일 항목 카운트 업데이트 함수
function updateTodoItemCount(todoArray = []) {
  // 할 일 배열의 길이
  const totalTodoCount = todoArray.length;
  // 할 일 항목 중 완료한 항목의 개수
  const completedTodoCount = todoArray.filter((todo) => todo.complete).length;

  if (totalCount && completedCount) {
    totalCount.textContent = `총: ${totalTodoCount}개 /`;
    completedCount.textContent = `완료: ${completedTodoCount}개`;
  }
}

// 할 일 항목 생성 함수
function createTodoItem(item) {
  // 할 일 항목 생성
  const todoItem = document.createElement("li");
  todoItem.classList.add("todo_item");
  if (item.complete) todoItem.classList.add("todo_item-completed");
  todoItem.setAttribute("data-id", item.id);

  // 할 일 항목 텍스트 생성
  const itemText = document.createElement("span");
  itemText.classList.add("todo_text");
  itemText.textContent = `${item.text}`;

  // 할 일 항목 완료 버튼 생성
  const completeBtn = document.createElement("button");
  const completeSvg = document.createElementNS(SVG_NS, "svg");
  const completePath = document.createElementNS(SVG_NS, "path");

  completeBtn.classList.add("todo_completed");
  completeBtn.setAttribute("type", "button");
  completeBtn.setAttribute("data-action", "toggle");

  completeSvg.setAttribute("width", "16");
  completeSvg.setAttribute("height", "16");
  completeSvg.setAttribute("viewBox", "0 0 16 16");
  completeSvg.setAttribute("fill", "currentColor");
  completeSvg.setAttribute("aria-hidden", "true");

  completePath.setAttribute(
    "d",
    "M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0",
  );

  completeSvg.append(completePath);
  completeBtn.append(completeSvg, "완료");

  // 할 일 항목 삭제 버튼 생성
  const deleteBtn = document.createElement("button");
  const deleteSvg = document.createElementNS(SVG_NS, "svg");
  const deletePath = document.createElementNS(SVG_NS, "path");

  deleteBtn.classList.add("todo_delete");
  deleteBtn.setAttribute("type", "button");
  deleteBtn.setAttribute("data-action", "delete");

  deleteSvg.setAttribute("width", "16");
  deleteSvg.setAttribute("height", "16");
  deleteSvg.setAttribute("viewBox", "0 0 16 16");
  deleteSvg.setAttribute("fill", "currentColor");
  deleteSvg.setAttribute("aria-hidden", "true");

  deletePath.setAttribute(
    "d",
    "M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708",
  );

  deleteSvg.append(deletePath);
  deleteBtn.append(deleteSvg, "삭제");

  // 할 일 항목에 만든 요소들 추가
  todoItem.append(itemText, completeBtn, deleteBtn);

  // 만들어진 할 일 항목 반환
  return todoItem;
}

// 입력값 유효성 검사 함수
function validateValue(inputValue) {
  try {
    // 문자열이 아닌 값이 들어와도 안전하게 공백 정리
    const text = typeof inputValue === "string" ? inputValue.trim() : "";

    // 입력 값이 없으면 오류를 던짐
    if (!text.length) throw new Error("내용을 입력해주세요.");

    return true;
  } catch (error) {
    // 안내문을 띄우기
    window.alert(error.message);

    // 입력창을 비우기, 포커싱, 입력 수 제한 업데이트
    todoInput.value = "";
    todoInput.focus();
    updateInputLimit();

    return false;
  }
}

/* ------------------------------ */

// 로컬 저장소 데이터 설정하기 함수
function setLocalStorage(data) {
  try {
    // 저장할 데이터가 배열이 아닐때
    if (!Array.isArray(data)) {
      throw new Error("저장할 데이터가 배열이 아닙니다.");
    }

    // 값이 유효한지
    const isAllValid = data.every(
      (item) =>
        item !== null &&
        !Array.isArray(item) &&
        typeof item === "object" &&
        typeof item.id === "number" &&
        Number.isFinite(item.id) &&
        typeof item.text === "string" &&
        typeof item.complete === "boolean",
    );

    // 값이 유효하지 않으면
    if (!isAllValid) {
      throw new Error("유효하지 않은 할 일 항목이 포함되어 있습니다.");
    }

    // 데이터 저장
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    console.log("데이터 저장 성공");
    return true;
  } catch (error) {
    console.error("로컬 스토리지 저장 실패:", error.message);
    return false;
  }
}

// 로컬 저장소 데이터 불러오기 함수
function getLocalStorage() {
  try {
    // 로컬 저장소의 값을 가져오고 없으면 오류발생
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      const error = new Error("저장소에 값이 없습니다.");
      error.code = "EMPTY_DATA";
      throw error;
    }

    // 저장소의 값을 역직렬화하고 결과가 배열이 아니면 오류 발생
    const todoArray = JSON.parse(data);
    if (!Array.isArray(todoArray)) {
      const error = new Error("불러온 데이터가 배열이 아닙니다.");
      error.code = "NOT_ARRAY";
      throw error;
    }

    // 유효한 값만을 모아 새로운 배열을 생성
    const validArray = todoArray.filter(
      (item) =>
        item !== null &&
        !Array.isArray(item) &&
        typeof item === "object" &&
        typeof item.id === "number" &&
        Number.isFinite(item.id) &&
        typeof item.text === "string" &&
        typeof item.complete === "boolean",
    );

    // 배열의 값에 유효하지 않은 값이 있으면 오류 발생
    if (validArray.length !== todoArray.length) {
      const error = new Error("잘못된 형식의 항목이 있어 일부만 복구했습니다.");
      error.code = "PARTIAL_INVALID_ITEM";
      error.data = validArray;
      throw error;
    }

    // 유효한 값만 있는 배열을 반환
    console.log("데이터 불러오기 성공");
    return validArray;
  } catch (error) {
    // 에러 코드에 따른 처리
    switch (error?.code) {
      case "EMPTY_DATA":
        console.info(
          "로컬 스토리지 불러오기 실패(빈 배열 반환):",
          error.message,
        );
        return [];
      case "NOT_ARRAY":
        console.warn(
          "로컬 스토리지 불러오기 실패(빈 배열 반환):",
          error.message,
        );
        return [];
      case "PARTIAL_INVALID_ITEM":
        console.warn(
          "로컬 스토리지 불러오기 실패(유효 항목만 반환):",
          error.message,
        );
        return error.data;
      // 문법 오류로 역직렬화 실패 시 처리
      default:
        console.error("로컬 스토리지 불러오기 실패(빈 배열 반환):", error);
        return [];
    }
  }
}

/* ------------------------------ */

// 렌더 함수
function render() {
  // 로컬 저장소에서 할 일 배열 불러오기
  const todoArray = getLocalStorage();

  // 할 일 항목 배열 생성
  const todoItemArray = todoArray.map((item) => createTodoItem(item));

  // 할 일 목록에 항목을 추가
  todoList.replaceChildren(...todoItemArray);

  // 할 일 항목 카운트 업데이트
  updateTodoItemCount(todoArray);

  // 후처리
  console.log("렌더링 성공");
}

// 할 일 항목 추가 함수
function addTodoItem() {
  // 입력값 검사
  if (!validateValue(todoInput.value)) return;

  // 로컬 저장소에서 할 일 배열 불러오기
  const todoArray = getLocalStorage();

  // todo 객체 생성 후 로컬 저장소에 저장
  const todo = {
    id: Date.now(),
    text: todoInput.value.trim(),
    complete: false,
  };
  todoArray.push(todo);
  setLocalStorage(todoArray);

  // 후처리
  render();
  todoInput.value = "";
  updateInputLimit();
}

// 할 일 항목 삭제 함수
function deleteTodoItem(targetId) {
  // 로컬 저장소에서 할 일 배열 불러오기
  let todoArray = getLocalStorage();

  // 할 일 배열 항목 중 id 속성 값이 targetId와 일치하면 삭제
  todoArray = todoArray.filter((todo) => Number(todo.id) !== targetId);
  setLocalStorage(todoArray);

  // 후처리
  render();
}

// 할 일 항목 완료 함수
function completedTodoItem(targetId) {
  // 로컬 저장소에서 할 일 배열 불러오기
  const todoArray = getLocalStorage();

  // 할 일 배열 항목 중 id 속성 값이 targetId와 일치한 항목을 찾기 없으면 종료
  const targetTodo = todoArray.find((todo) => Number(todo.id) === targetId);
  if (!targetTodo) return;

  // 찾은 항목의 complete 속성 값을 갱신(false → true or true → false)
  targetTodo.complete = !targetTodo.complete;
  setLocalStorage(todoArray);

  // 후처리
  render();
}

/* ------------------------------ */

// 페이지 로드 시 렌더링
render();
updateInputLimit();

/* ------------------------------ */

// 입력창에 입력 시 입력 수 제한 업데이트
todoInput.addEventListener("input", updateInputLimit);

// 할 일 항목 추가
todoForm.addEventListener("submit", function (event) {
  event.preventDefault();
  addTodoItem();
});

// 할 일 목록을 클릭하면(버튼의 이벤트 위임)
todoList.addEventListener("click", function (event) {
  // 이벤트 버블링 방지
  event?.stopPropagation();

  // 클릭한 위치에서 data-action 속성을 가진 가장 가까운 버튼 찾기
  const actionButton = event.target.closest("button[data-action]");
  if (!actionButton || !this.contains(actionButton)) return;

  // 버튼에서 가장 가까운 할 일 항목 찾기
  const todoItem = actionButton.closest(".todo_item");
  if (!todoItem) return;

  // 찾은 항목의 data-id 속성 값
  const targetId = Number(todoItem.dataset.id);

  // 찾은 버튼의 data-action 속성 값
  const action = actionButton.dataset.action;

  // 완료 버튼을 눌렀다면
  if (action === "toggle") completedTodoItem(targetId);
  // 삭제 버튼을 눌렀다면
  else if (action === "delete") deleteTodoItem(targetId);
});

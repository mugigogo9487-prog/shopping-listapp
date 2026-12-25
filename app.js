"use strict";
const STORAGE_KEY = "shopping-list:v1";
const $ = (id) => document.getElementById(id);

// item: { id, text, checked }  배열 순서가 곧 추가한 순서다.
let items = [];
let saveBlocked = false; // 읽지 못한 원본을 보관하지 못했을 때 덮어쓰기를 막는다

function showError(message) {
  $("error").textContent = message;
  $("error").hidden = !message;
}

function isItem(i) {
  return i && typeof i.id === "string" && typeof i.text === "string" && typeof i.checked === "boolean";
}

function load() {
  let raw = null;
  items = [];
  saveBlocked = false;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return;
    const data = JSON.parse(raw);
    if (!Array.isArray(data) || !data.every(isItem)) throw new Error("invalid data");
    items = data;
  } catch {
    if (raw === null) {
      showError("브라우저 저장소를 사용할 수 없습니다. 사이트 데이터 설정을 확인하세요.");
      return;
    }
    // 다음 저장이 원본을 덮어쓰기 전에 따로 보관한다.
    try {
      localStorage.setItem(`${STORAGE_KEY}:broken:${Date.now()}`, raw);
      localStorage.removeItem(STORAGE_KEY);
      showError("저장된 목록을 읽지 못해 빈 목록으로 시작합니다. 원본은 브라우저 저장소에 따로 보관했습니다.");
    } catch {
      saveBlocked = true;
      showError("저장된 목록을 읽지 못했고 원본도 보관하지 못했습니다. 원본을 지키기 위해 저장을 막았습니다.");
    }
  }
}

// 저장에 성공했을 때만 화면의 목록을 바꾼다.
function update(next) {
  let saved = true;
  try {
    if (saveBlocked) throw new Error("blocked");
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    items = next;
    showError("");
  } catch {
    saved = false;
    showError("저장하지 못해 변경하지 않았습니다. 브라우저의 저장 공간을 확인하세요.");
  }
  render();
  return saved;
}

function createRow(item) {
  const row = document.createElement("li");
  const label = document.createElement("label");
  const box = document.createElement("input");
  const text = document.createElement("span");
  const del = document.createElement("button");

  box.type = "checkbox";
  box.checked = item.checked;
  box.dataset.id = item.id;
  box.addEventListener("change", () => {
    update(items.map((i) => (i.id === item.id ? { ...i, checked: !i.checked } : i)));
    // 목록을 다시 그리면 포커스가 사라지므로 같은 항목으로 되돌린다.
    [...$("list").querySelectorAll("input")].find((b) => b.dataset.id === item.id)?.focus();
  });
  text.textContent = item.text;

  del.type = "button";
  del.className = "delete";
  del.textContent = "삭제";
  del.setAttribute("aria-label", `${item.text} 삭제`);
  del.addEventListener("click", () => {
    const index = items.findIndex((i) => i.id === item.id);
    update(items.filter((i) => i.id !== item.id));
    const buttons = $("list").querySelectorAll(".delete");
    (buttons[Math.min(index, buttons.length - 1)] ?? $("text")).focus();
  });

  label.append(box, text);
  row.append(label, del);
  return row;
}

function render() {
  $("list").replaceChildren(...items.map(createRow));
  $("empty").hidden = items.length > 0;
  const done = items.filter((i) => i.checked).length;
  $("summary").textContent = items.length ? `${items.length}개 중 ${done}개 담음` : "";
}

$("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const text = $("text").value.trim();
  if (text) {
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    if (update([...items, { id, text, checked: false }])) $("text").value = "";
  }
  $("text").focus();
});

// 다른 탭에서 바꾼 내용을 반영한다. key가 null이면 저장소 전체를 지운 것이다.
window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  load();
  render();
});

load();
render();

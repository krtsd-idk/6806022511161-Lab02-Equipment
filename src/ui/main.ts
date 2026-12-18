// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import { addItem, borrowItem, listAvailable, removeItem, returnItem } from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
// querySelector อาจได้ null และได้ type กว้าง ๆ เป็น Element
// จึงเช็คด้วย instanceof ก่อนใช้ (ห้ามใช้ ! หรือ as)
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
if (!(list instanceof HTMLUListElement)) throw new Error("ไม่พบ <ul id=\"equipment-list\">");
if (!(summary instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"summary\">");
if (!(message instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"message\">");
const form = document.querySelector("#add-form");
if (!(form instanceof HTMLFormElement)) throw new Error("ไม่พบ <form id=\"add-form\">");
const input = document.querySelector("#new-name");
if (!(input instanceof HTMLInputElement)) throw new Error("ไม่พบ <input id=\"new-name\">");

// ---------- state ----------
// ข้อมูลอยู่ที่ตัวแปรนี้ที่เดียว หน้าจอวาดจากตัวแปรนี้
let items: Equipment[] = loadItems();

// ฟังก์ชันที่ใช้ element ข้างบน เขียนเป็น arrow function (const ... = () => {})
// ถ้าเขียน function render() {...} TS จะฟ้อง 'list' is possibly 'null' ทั้งที่เช็คแล้ว
// เพราะ function ถูกยกขึ้นไปไว้บนสุดของไฟล์ ก่อนบรรทัดที่เช็ค

// ---------- แสดงข้อความ ----------
// ส่งข้อความว่าง "" เพื่อซ่อน
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${listAvailable(current).length}`;

  // CP5: วาดรายการอุปกรณ์ใน list (ต่อยอดจาก Lab 1 CP5 ที่ใช้ for...of + createElement("li"))
  list.replaceChildren();
  for (const item of current) {
    const row = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = item.status === "available"
      ? `${item.name} · ว่าง`
      : `${item.name} · ${item.borrowedBy ?? "ไม่ทราบผู้ยืม"}ยืม`;
    row.append(label);

    const action = document.createElement("button");
    action.type = "button";
    action.textContent = item.status === "available" ? "ยืม" : "คืน";
    action.dataset.id = String(item.id);
    action.dataset.action = item.status === "available" ? "borrow" : "return";
    row.append(action);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "ลบ";
    remove.dataset.id = String(item.id);
    remove.dataset.action = "remove";
    row.append(remove);
    list.append(row);
  }
};

// ---------- CP6 event ----------
form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    items = addItem(items, input.value);
    saveItems(items);
    render(items);
    input.value = "";
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

list.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;
  const id = Number(target.dataset.id);
  try {
    if (target.dataset.action === "borrow") items = borrowItem(items, id, USER_ID);
    else if (target.dataset.action === "return") items = returnItem(items, id);
    else if (target.dataset.action === "remove") items = removeItem(items, id);
    else return;
    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");

const toggle = document.querySelector(".menu-toggle");
const menu = document.querySelector(".menu");
toggle.addEventListener("click", () =>
  toggle.setAttribute("aria-expanded", menu.classList.toggle("is-open")));

// Announcement bar: rotates every 4s, pauses on hover or keyboard focus.
const ticker = document.querySelector(".ticker");
const messages = [...ticker.querySelectorAll(".ticker-item")];
let message = 0;
let timer;

function showMessage(index) {
  message = (index + messages.length) % messages.length;
  messages.forEach((item, i) => item.classList.toggle("is-active", i === message));
}
function stopTicker() { clearInterval(timer); }
function startTicker() {
  stopTicker();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  timer = setInterval(() => showMessage(message + 1), 4000);
}

ticker.querySelectorAll("button").forEach(button =>
  button.addEventListener("click", () => showMessage(message + Number(button.dataset.ticker))));
ticker.addEventListener("mouseenter", stopTicker);
ticker.addEventListener("mouseleave", startTicker);
ticker.addEventListener("focusin", stopTicker);
ticker.addEventListener("focusout", startTicker);
startTicker();

// Shop by Category: opens on hover with a mouse, on click or tap everywhere.
if (document.querySelector(".has-mega")) {
  const item = document.querySelector(".has-mega");
  const trigger = item.querySelector("button");
  function setMega(open) {
    item.classList.toggle("open", open);
    trigger.setAttribute("aria-expanded", open);
  }
  let pinned = false;
  const pin = v => { pinned = v; setMega(v); };
  item.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") setMega(true); });
  item.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !pinned) setMega(false); });
  trigger.addEventListener("click", () => pin(!pinned));
  document.addEventListener("click", e => { if (!item.contains(e.target)) pin(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") pin(false); });
}

// Contact form: inline validation. There is no sending service yet, and the message says so.
const contact = document.querySelector("form.contact");
if (contact) {
  const fields = [...contact.querySelectorAll("input, textarea")];
  const status = contact.querySelector("[role=status]");
  contact.noValidate = true;
  fields.forEach(field => {
    const error = document.createElement("span");
    error.className = "field-error";
    error.id = `${field.name}-error`;
    field.after(error);
    field.setAttribute("aria-describedby", error.id);
  });
  function check(field) {
    let message = "";
    if (!field.value.trim()) message = `Please enter your ${field.name}.`;
    else if (field.type === "email" && !field.validity.valid) message = "Please enter a valid email address.";
    field.setAttribute("aria-invalid", Boolean(message));
    field.nextElementSibling.textContent = message;
    return !message;
  }
  contact.addEventListener("input", e => {
    status.textContent = "";
    if (e.target.getAttribute("aria-invalid") === "true") check(e.target);
  });
  contact.addEventListener("submit", e => {
    e.preventDefault();
    const invalid = fields.filter(field => !check(field));
    if (invalid.length) { status.textContent = ""; invalid[0].focus(); return; }
    const data = new FormData(contact);
    window.open(`https://wa.me/97459983718?text=${encodeURIComponent(`${data.get("message")}\n\n${data.get("name")} (${data.get("email")})`)}`, "_blank", "noopener");
    status.textContent = "Press send in WhatsApp to deliver your message.";
  });
}

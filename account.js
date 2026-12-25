const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const authView = $("#auth"), profileView = $("#profile"), head = $(".page-head");
const say = (form, msg, ok) => { const el = form.querySelector(".msg"); el.textContent = msg; el.className = "msg " + (ok ? "ok" : "err"); el.setAttribute("role", ok ? "status" : "alert"); };
const gates = { login: ["email", "password"], signup: ["name", "email", "password", "confirm"], details: ["name"], password: ["old", "next"] };
function gate(form) {
  const need = gates[form.id]; if (!need) return;
  form.querySelector("button[type=submit]").disabled = form.dataset.busy === "1" || !need.every(n => form.elements[n].value.trim());
}
const busy = (form, on) => {
  if (!gates[form.id]) return form.querySelectorAll("button[type=submit]").forEach(b => { b.disabled = on; form.setAttribute("aria-busy", on); });
  form.dataset.busy = on ? "1" : "0"; form.setAttribute("aria-busy", on); gate(form);
};

function show() {
  const me = YB.current();
  document.documentElement.classList.toggle("auth-mode", !me);
  authView.hidden = !!me; profileView.hidden = !me;
  head.querySelector("h1").textContent = me ? "My Account" : "Log in or sign up";
  head.querySelector("p").textContent = me ? `Welcome back, ${me.name.split(" ")[0]}.` : "Access your profile and see your orders.";
  if (me) fillProfile(me);
}
function fillProfile(me) {
  $("#avatar").textContent = me.name.split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
  $("#p-name").textContent = me.name; $("#p-email").textContent = me.email;
  $("#p-since").textContent = "Member since " + new Date(me.created).toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const f = $("#details"); f.elements.name.value = me.name; f.phone.value = me.phone || ""; f.email.value = me.email;
  gate(f);
  renderOrders();
}
function renderOrders() {
  const list = YB.orders();
  $("#order-count").textContent = list.length;
  $("#clear-orders").hidden = !list.length;
  $("#orders-list").innerHTML = list.length ? list.map(o => `<li class="order-card">
      <div class="order-top"><dl><div><dt>Order</dt><dd>${esc(o.id)}</dd></div>
        <div><dt>Date</dt><dd>${new Date(o.time).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</dd></div>
        <div><dt>Total</dt><dd>${esc(o.total || "Not recorded")}</dd></div></dl><span class="badge">${esc(o.status)}</span></div>
      <ul class="order-items">${o.items.map(i => `<li><span>${esc(i.name)}</span><span>Qty ${esc(i.qty)}</span></li>`).join("")}</ul>
      <div class="order-bottom"><span>${esc(o.channel === "WhatsApp" ? "Sent on WhatsApp" : "Cart")}</span>
        <a href="${esc(o.url)}" target="_blank" rel="noopener">View product</a>
        <button type="button" data-remove="${esc(o.id)}">Remove</button></div></li>`).join("")
    : `<li class="empty"><b>No orders yet</b><p>When you tap Order on a product while logged in, it shows up here.</p>
        <a class="button" href="best-sellers.html">Shop best sellers</a></li>`;
}
function tab(name) {
  document.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === name));
  document.querySelectorAll("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== name);
}
document.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => tab(b.dataset.tab)));

async function run(form, fn) {
  busy(form, true); say(form, "", true);
  try { await fn(); } catch (err) { say(form, err.message, false); } finally { busy(form, false); }
}
$("#login").addEventListener("submit", e => { e.preventDefault(); const f = e.target;
  run(f, async () => { await YB.login(f.email.value, f.password.value); f.reset(); location.reload(); }); });
$("#signup").addEventListener("submit", e => { e.preventDefault(); const f = e.target;
  run(f, async () => {
    if (f.password.value !== f.confirm.value) throw new Error("Passwords don’t match.");
    await YB.signup({ name: f.elements.name.value, email: f.email.value, phone: f.phone.value, password: f.password.value });
    f.reset(); location.reload();
  }); });
$("#details").addEventListener("submit", e => { e.preventDefault(); const f = e.target;
  run(f, async () => { YB.update({ name: f.elements.name.value, phone: f.phone.value }); say(f, "Saved.", true); show(); }); });
$("#password").addEventListener("submit", e => { e.preventDefault(); const f = e.target;
  run(f, async () => { await YB.changePassword(f.old.value, f.next.value); f.reset(); say(f, "Password updated.", true); }); });
$("#logout").addEventListener("click", () => { YB.logout(); location.reload(); });
$("#clear-orders").addEventListener("click", () => { if (confirm("Remove all orders from your history?")) { YB.clearOrders(); renderOrders(); } });
$("#orders-list").addEventListener("click", e => { const id = e.target.dataset.remove; if (id) { YB.removeOrder(id); renderOrders(); } });
document.querySelectorAll(".pw-toggle").forEach(c => c.addEventListener("change", () =>
  c.closest("form").querySelectorAll("input[data-pw]").forEach(i => i.type = c.checked ? "text" : "password")));
function authTab(name) {
  document.querySelectorAll("[data-auth-panel]").forEach(p => p.hidden = p.dataset.authPanel !== name);
  document.querySelectorAll(".msg, .smsg").forEach(m => m.textContent = "");
  document.querySelectorAll(".aform [aria-invalid]").forEach(i => mark(i, ""));
  document.querySelector(`[data-auth-panel="${name}"] input`).focus();
}
document.querySelectorAll("[data-switch]").forEach(b => b.addEventListener("click", () => authTab(b.dataset.switch)));
document.querySelectorAll(".aform, .form").forEach(f => { f.addEventListener("input", () => gate(f)); gate(f); });
document.querySelectorAll(".eye").forEach(b => b.addEventListener("click", () => {
  const input = b.parentElement.querySelector("input"), show = input.type === "password";
  input.type = show ? "text" : "password"; b.setAttribute("aria-pressed", show); b.setAttribute("aria-label", show ? "Hide password" : "Show password");
}));
document.querySelectorAll(".social").forEach(b => b.addEventListener("click", () =>
  b.closest("[data-auth-panel]").querySelector(".smsg").textContent = `${b.dataset.social} sign-in isn’t connected yet. Please use your email below.`));
document.querySelector(".forgot").addEventListener("click", e =>
  say($("#login"), "Password reset needs an email service, which isn’t connected yet. Message the store on WhatsApp and they can help.", false));
// Field hints once a field is left. auth.js still does the real validation on submit.
function mark(input, message) {
  const field = input.closest(".field");
  let hint = field.querySelector(".hint");
  if (!hint) { hint = document.createElement("span"); hint.className = "hint"; hint.id = input.id + "-hint"; hint.setAttribute("aria-live", "polite"); field.append(hint); input.setAttribute("aria-describedby", hint.id); }
  hint.textContent = message;
  input.setAttribute("aria-invalid", Boolean(message));
}
function hintFor(input) {
  const v = input.value, form = input.form;
  if (!v) return "";
  if (input.type === "email" && !/^\S+@\S+\.\S+$/.test(v.trim())) return "Please enter a valid email address.";
  if (form.id === "signup" && input.name === "password" && v.length < 8) return "Password must be at least 8 characters.";
  if (input.name === "confirm" && v !== form.elements.password.value) return "Passwords don’t match.";
  return "";
}
document.querySelectorAll(".aform input").forEach(input => {
  input.addEventListener("blur", () => mark(input, hintFor(input)));
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") mark(input, hintFor(input));
    const confirm = input.form.elements.confirm;
    if (input.name === "password" && confirm?.getAttribute("aria-invalid") === "true") mark(confirm, hintFor(confirm));
  });
});
show();

document.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("keydown", e => {
  if (!e.key.startsWith("Arrow")) return;
  e.preventDefault();
  const other = [...document.querySelectorAll("[data-tab]")].find(t => t !== b);
  other.focus(); tab(other.dataset.tab);
}));

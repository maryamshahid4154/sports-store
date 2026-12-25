// Browser-only accounts (localStorage). Loaded on every page.
// Passwords are salted + hashed with PBKDF2 and never stored in plain text,
// but there is no server: accounts and orders live only in this browser.
const YB = (() => {
  const USERS = "yb_users", SESSION = "yb_session";
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const fail = msg => { throw new Error(msg); };

  async function hash(password, salt) {
    if (!window.crypto?.subtle) fail("Your browser can’t protect passwords on this connection. Open the site over https.");
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
    return b64(await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256" }, key, 256));
  }
  const users = () => read(USERS, []);
  const saveUsers = list => write(USERS, list) || fail("Couldn’t save. Your browser may be blocking storage.");
  const clean = u => u && { id: u.id, name: u.name, email: u.email, phone: u.phone, created: u.created };
  const current = () => { const id = read(SESSION, null); return clean(users().find(u => u.id === id)); };
  const ordersKey = id => "yb_orders_" + id;

  async function signup({ name, email, phone, password }) {
    name = name.trim(); email = email.trim().toLowerCase();
    if (!name) fail("Please enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(email)) fail("Please enter a valid email address.");
    if (password.length < 8) fail("Password must be at least 8 characters.");
    const list = users();
    if (list.some(u => u.email === email)) fail("An account with this email already exists. Try logging in.");
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const user = { id: "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, email, phone: phone.trim(),
      salt: b64(salt), hash: await hash(password, salt), created: new Date().toISOString() };
    saveUsers([...list, user]); write(SESSION, user.id);
    return clean(user);
  }
  async function login(email, password) {
    const user = users().find(u => u.email === email.trim().toLowerCase());
    if (!user || (await hash(password, unb64(user.salt))) !== user.hash) fail("Incorrect email or password.");
    write(SESSION, user.id);
    return clean(user);
  }
  const logout = () => { try { localStorage.removeItem(SESSION); } catch {} };
  function update(fields) {
    const me = current() || fail("Please log in again.");
    const name = fields.name.trim(); if (!name) fail("Please enter your name.");
    saveUsers(users().map(u => u.id === me.id ? { ...u, name, phone: fields.phone.trim() } : u));
    return current();
  }
  async function changePassword(oldPw, newPw) {
    const me = current() || fail("Please log in again.");
    const user = users().find(u => u.id === me.id);
    if ((await hash(oldPw, unb64(user.salt))) !== user.hash) fail("Your current password is incorrect.");
    if (newPw.length < 8) fail("New password must be at least 8 characters.");
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const next = { ...user, salt: b64(salt), hash: await hash(newPw, salt) };
    saveUsers(users().map(u => u.id === me.id ? next : u));
  }
  const orders = () => { const me = current(); return me ? read(ordersKey(me.id), []) : []; };
  function addOrder(order) {
    const me = current(); if (!me) return;
    const list = read(ordersKey(me.id), []);
    if (list[0] && list[0].summary === order.summary && Date.now() - list[0].time < 3000) return; // double click
    write(ordersKey(me.id), [{ id: "YB-" + Date.now().toString(36).toUpperCase(), time: Date.now(), ...order }, ...list]);
  }
  function removeOrder(id) { const me = current(); if (me) write(ordersKey(me.id), read(ordersKey(me.id), []).filter(o => o.id !== id)); }
  function clearOrders() { const me = current(); if (me) write(ordersKey(me.id), []); }

  // Header: show the first name once logged in, and always link to the account page.
  const link = document.querySelector('.action[aria-label="Account"]');
  if (link) {
    link.href = "account.html";
    const me = current();
    if (me) { link.querySelector("span").textContent = me.name.split(" ")[0]; link.setAttribute("aria-label", "Account: " + me.name); }
  }

  // Every Order / Add to cart button is saved to the logged-in user's order history.
  document.addEventListener("click", e => {
    const a = e.target.closest("a.order");
    if (!a || !current()) return;
    if (a.href.startsWith("https://wa.me/")) {
      const text = new URL(a.href).searchParams.get("text") || "";
      const m = text.match(/order: (\d+) × (.+?) \(((?:from )?QAR [\d.,]+)\) - (https\S+)/);
      if (!m) return;
      addOrder({ channel: "WhatsApp", status: "Request sent", total: m[3], url: m[4], items: [{ name: m[2], qty: Number(m[1]) }], summary: m[0] });
    } else if (a.classList.contains("cart")) {
      const box = document.querySelector(".detail"), name = box?.querySelector("h1")?.textContent;
      if (!name) return;
      const opt = box.querySelector("select")?.selectedOptions[0]?.textContent.replace(/ \(sold out\)$/, "");
      const qty = Number(box.querySelector(".qty input")?.value || 1);
      const total = (box.querySelector(".total")?.textContent || "").replace(/^Total:\s*/, "");
      addOrder({ channel: "chang.qa cart", status: "Added to cart", total, url: a.href, items: [{ name: name + (opt ? " – " + opt : ""), qty }], summary: name + opt + qty });
    }
  });
  return { current, signup, login, logout, update, changePassword, orders, removeOrder, clearOrders };
})();

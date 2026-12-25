// Shared UI: icons, header state, search, WhatsApp button, placeholder links.
(() => {
  const base = location.pathname.includes("/blog/") ? "../" : "";
  const I = {"user": "<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\" /> <circle cx=\"12\" cy=\"7\" r=\"4\" />", "heart": "<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\" />", "bag": "<path d=\"M16 10a4 4 0 0 1-8 0\" /> <path d=\"M3.103 6.034h17.794\" /> <path d=\"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z\" />", "search": "<path d=\"m21 21-4.34-4.34\" /> <circle cx=\"11\" cy=\"11\" r=\"8\" />", "menu": "<path d=\"M4 5h16\" /> <path d=\"M4 12h16\" /> <path d=\"M4 19h16\" />", "x": "<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />", "left": "<path d=\"m15 18-6-6 6-6\" />", "right": "<path d=\"m9 18 6-6-6-6\" />", "pin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /> <circle cx=\"12\" cy=\"10\" r=\"3\" />", "chat": "<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\" />", "mail": "<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\" /> <rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\" />", "phone": "<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\" />", "filter": "<path d=\"M10 5H3\" /> <path d=\"M12 19H3\" /> <path d=\"M14 3v4\" /> <path d=\"M16 17v4\" /> <path d=\"M21 12h-9\" /> <path d=\"M21 19h-5\" /> <path d=\"M21 5h-7\" /> <path d=\"M8 10v4\" /> <path d=\"M8 12H3\" />", "sort": "<path d=\"m21 16-4 4-4-4\" /> <path d=\"M17 20V4\" /> <path d=\"m3 8 4-4 4 4\" /> <path d=\"M7 4v16\" />"};
  const svg = n => `<svg class="li" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  const all = (s, fn) => document.querySelectorAll(s).forEach(fn);
  const swap = (s, n) => all(s, el => { const c = el.getAttribute("class"); el.outerHTML = svg(n).replace('class="li"', `class="li ${c || ""}"`); });
  document.body.dataset.page = location.pathname.split("/").pop().replace(".html", "");
  swap('.action[aria-label^="Account"] svg', "user");
  swap('.action[aria-label="Wishlist"] svg', "heart");
  swap('.action[aria-label="Cart"] svg', "bag");
  swap(".search-icon", "search");
  swap('.ct aside a[href*="wa.me"] svg', "chat");
  swap('.ct aside a[href*="store-location"] svg', "pin");
  swap('.ct aside a[href*="best-sellers"] svg', "bag");
  all('[data-ticker="-1"],[data-pick-step="-1"],[data-arc="-1"]', b => b.innerHTML = svg("left"));
  all('[data-ticker="1"],[data-pick-step="1"],[data-arc="1"]', b => b.innerHTML = svg("right"));
  all(".menu-toggle", b => b.insertAdjacentHTML("afterbegin", svg("menu")));
  all(".filter-toggle", b => b.insertAdjacentHTML("afterbegin", svg("filter")));
  all(".bar select", s => s.insertAdjacentHTML("beforebegin", svg("sort")));
  all(".drawer-close", b => { b.setAttribute("aria-label", "Close filters"); b.innerHTML = svg("x"); });

  const header = document.querySelector(".header");
  if (header) {
    const stuck = () => header.classList.toggle("is-stuck", header.getBoundingClientRect().top <= 0 && scrollY > 8);
    addEventListener("scroll", stuck, { passive: true }); stuck();
    if (!header.querySelector(".language-picker")) {
      const language = document.createElement("select");
      language.className = "language-picker";
      language.setAttribute("aria-label", "Language");
      language.innerHTML = '<option value="en">English</option><option value="ar">Arabic</option>';
      language.value = localStorage.getItem("site-language") || "en";
      language.addEventListener("change", () => {
        localStorage.setItem("site-language", language.value);
      });
      const actions = header.querySelector(".actions");
      if (actions) actions.before(language);
      else header.append(language);
    }
  }

  // Every page except home gets one breadcrumb bar: Back, then where you are.
  const main = document.querySelector("main");
  if (main && !document.body.classList.contains("home")) {
    let bar = main.querySelector(".crumbs");
    if (!bar) {
      bar = document.createElement("nav");
      bar.className = "crumbs";
      bar.setAttribute("aria-label", "Breadcrumb");
      const home = Object.assign(document.createElement("a"), { href: base + "index.html", textContent: "Home" });
      const here = Object.assign(document.createElement("span"), { textContent: document.title.split("|")[0].trim() });
      bar.append(home, " / ", here);
      main.prepend(bar);
    }
    const back = document.createElement("button");
    back.type = "button";
    back.className = "page-back";
    back.innerHTML = svg("left") + "Back";
    back.addEventListener("click", () => {
      const fromSite = location.protocol === "file:" || (document.referrer && new URL(document.referrer).origin === location.origin);
      if (fromSite && history.length > 1) history.back();
      else location.href = base + "index.html";
    });
    bar.prepend(back);
  }

  // Drag to scroll image loops with a mouse or touch.
  document.querySelectorAll(".loop,.home .arc,.home .pick-viewport").forEach(scroller => {
      let down = false, startX = 0, startScroll = 0;
      scroller.addEventListener("pointerdown", e => {
        if ((e.pointerType === "mouse" && e.button !== 0) || e.target.closest("[data-save]")) return;
        down = true;
        startX = e.clientX;
        startScroll = scroller.scrollLeft;
        scroller.classList.add("is-dragging");
        scroller.setPointerCapture?.(e.pointerId);
      });
      scroller.addEventListener("pointermove", e => {
        if (!down) return;
        scroller.scrollLeft = startScroll - (e.clientX - startX);
      });
      const endDrag = e => {
        if (!down) return;
        down = false;
        scroller.classList.remove("is-dragging");
        scroller.releasePointerCapture?.(e.pointerId);
      };
      scroller.addEventListener("pointerup", endDrag);
      scroller.addEventListener("pointercancel", endDrag);
  });

  // Search covers the saved product list in products.js.
  const form = document.querySelector("form.search");
  if (form) {
    const input = form.querySelector("input"), box = document.createElement("div");
    box.className = "ui-results"; box.hidden = true; form.append(box);
    let ready;
    const load = () => ready ||= typeof SAVED !== "undefined" ? Promise.resolve() : new Promise((ok, no) => {
      const s = document.createElement("script"); s.src = base + "products.js"; s.onload = ok; s.onerror = no; document.head.append(s);
    });
    const run = async () => {
      const q = input.value.trim().toLowerCase();
      if (!q) { box.hidden = true; return; }
      await load();
      const seen = new Map();
      Object.values(SAVED).join("\n").split("\n").forEach(line => { const [h, name] = line.split("|"); if (name) seen.set(h, name); });
      const hits = [...seen].filter(([, name]) => q.split(/\s+/).every(w => name.toLowerCase().includes(w))).slice(0, 8);
      box.replaceChildren(...hits.map(([h, name]) => Object.assign(document.createElement("a"), { href: `${base}product.html?p=${encodeURIComponent(h)}`, textContent: name })));
      if (!hits.length) box.innerHTML = "<span>No matching products. Try another word.</span>";
      box.hidden = false;
    };
    input.addEventListener("input", run);
    input.addEventListener("focus", run);
    form.addEventListener("submit", async e => { e.preventDefault(); await run(); box.querySelector("a")?.focus(); });
    form.addEventListener("keydown", e => { if (e.key === "Escape") box.hidden = true; });
    document.addEventListener("click", e => { if (!form.contains(e.target)) box.hidden = true; });
  }

  if (!document.querySelector(".wa-float")) document.body.insertAdjacentHTML("beforeend",
    `<a class="wa-float" href="https://wa.me/97459983718" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></a>`);

  // Controls with no destination yet say so instead of jumping to the top.
  const toast = Object.assign(document.createElement("div"), { className: "ui-toast" });
  toast.setAttribute("role", "status"); document.body.append(toast);
  let timer;
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href="#"]');
    if (!a) return;
    e.preventDefault();
    const name = a.getAttribute("aria-label") || a.textContent.trim() || "This page";
    toast.textContent = a.matches(".cart") ? "The online cart isn’t connected yet. To buy, use “Buy now on WhatsApp”." : `${name}: this page isn’t available yet.`;
    clearTimeout(timer); timer = setTimeout(() => toast.textContent = "", 3500);
  });
})();

// Add to cart / wishlist on every product card and on the product page.
(() => {
  const read = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
  let timer;
  function add(key, item) {
    const list = read(key), found = list.find(x => x.handle === item.handle && (x.name === item.name || !(x.name + item.name).includes(" - ")));
    if (!found) list.push(item);
    else if (key === "yb_cart") found.qty = Math.min(99, found.qty + item.qty);
    const toast = document.querySelector(".ui-toast");
    try { localStorage.setItem(key, JSON.stringify(list)); toast.textContent = key === "yb_cart" ? "Added to cart" : "Added to wishlist"; }
    catch { toast.textContent = "Couldn’t save. Your browser is blocking storage."; }
    clearTimeout(timer); timer = setTimeout(() => toast.textContent = "", 2500);
  }
  window.YBStore = { add: item => add("yb_cart", item) };

  const priceOf = text => Number((text.match(/QAR\s*([\d,.]+)/)?.[1] || "0").replace(/,/g, ""));
  const buttons = cart => `<span class="save-row">${cart ? '<button type="button" data-save="yb_cart">Add to cart</button>' : ""}<button type="button" data-save="yb_wishlist" aria-label="Add to wishlist">♡</button></span>`;
  function decorate() {
    document.querySelectorAll(".pcard, .niche").forEach(card => {
      if (card.querySelector(".save-row")) return;
      const price = priceOf(card.querySelector(".prices b, :scope > b, .tag")?.textContent || "");
      card.insertAdjacentHTML("beforeend", buttons(price && !/sold out/i.test(card.textContent)));
    });
    const row = document.querySelector(".detail .actions-row");
    if (row && !row.querySelector("[data-save]")) row.insertAdjacentHTML("beforeend", '<button type="button" class="save-detail" data-save="yb_wishlist">♡ Add to wishlist</button>');
  }
  document.addEventListener("click", e => {
    const button = e.target.closest("[data-save]");
    if (!button) return;
    e.preventDefault();
    const card = button.closest(".pcard, .niche, .detail");
    const link = card.matches("a") ? card : card.querySelector('a[href*="product.html?p="]');
    const handle = new URLSearchParams(link && !card.matches(".detail") ? new URL(link.href).search : location.search).get("p");
    const name = card.querySelector(card.matches(".detail") ? "h1" : ".name, .tag b").textContent;
    const price = priceOf(card.querySelector(card.matches(".detail") ? ".price" : ".prices b, :scope > b, .tag")?.textContent || "");
    const img = card.querySelector(card.matches(".detail") ? ".pd-gallery .card img" : "img")?.src || "";
    add(button.dataset.save, { handle, name, price, img, qty: Number(card.querySelector(".qty input")?.value || 1) });
  });
  new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });
  decorate();
})();

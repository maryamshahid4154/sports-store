const box = document.querySelector(".detail");
const wanted = new URLSearchParams(location.search).get("p") || "";

async function load() {
  try {
    const res = await fetch(`https://chang.qa/products/${encodeURIComponent(wanted)}.js`);
    if (!res.ok) throw new Error(res.status);
    const d = await res.json();
    return { handle: d.handle, name: d.title, live: true,
      images: d.images.map(src => src.startsWith("//") ? "https:" + src : src),
      about: new DOMParser().parseFromString((d.description || "").replace(/<\/(p|li|div|h\d)>|<br\s*\/?>/gi, "$&\n"), "text/html").body.textContent.trim(),
      variants: d.variants.map(v => ({ id: v.id, title: v.title, price: v.price / 100, stock: v.available })) };
  } catch {
    const p = Object.keys(SAVED).flatMap(savedList).find(item => item.handle === wanted);
    return p && { ...p, live: false, images: [p.img], about: "", variants: [{ title: "Default Title", price: p.price, stock: p.stock, from: p.from }] };
  }
}

load().then(p => {
  if (!p) {
    box.innerHTML = `<p>This product couldn’t be loaded.</p>`;
    return;
  }
  document.title = `${p.name} | Your Brand`;
  document.querySelector(".crumbs span").textContent = p.name;
  const many = p.variants.length > 1;
  box.classList.add("pd");
  const fold = (title, body, open) => `<details ${open ? "open" : ""}><summary>${title}</summary><p>${body}</p></details>`;
  box.innerHTML = `<div>
      <div class="pd-gallery"><div class="thumbs">${p.images.slice(0, 5).map((src, i) => `<button type="button" aria-label="Image ${i + 1}"><img src="${esc(src)}" alt=""></button>`).join("")}</div>
        <div class="card"><img src="${esc(p.images[0])}" alt="${esc(p.name)}"></div></div></div>
    <div class="pd-info"><div class="pd-zoom" hidden></div><h1>${esc(p.name)}</h1><strong class="price"></strong><span class="status"></span>
      ${many ? `<label>Option <select hidden>${p.variants.map((v, i) => `<option value="${i}">${esc(v.title)}</option>`).join("")}</select></label><div class="pills">${p.variants.map((v, i) => `<button type="button" data-v="${i}" ${v.stock ? "" : "disabled"}>${esc(v.title)}</button>`).join("")}</div>` : ""}
      <div class="buy">Quantity ${stepper()}<span class="total" aria-live="polite"></span></div>
      <div class="actions-row"><a class="order cart" href="cart.html">Add to cart</a><a class="order wa" target="_blank" rel="noopener">Buy now on WhatsApp</a></div>
      ${fold("Product description", esc(p.about || "Ask us on WhatsApp for full product details."), true)}
      ${fold("Ordering and delivery", "Order on WhatsApp and we will confirm availability and delivery. Gym equipment includes free installation anywhere in Doha.")}</div>`;
  const zoom = box.querySelector(".pd-zoom"), frame = box.querySelector(".pd-gallery .card");
  frame.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || innerWidth < 900) return;
    const r = frame.getBoundingClientRect();
    zoom.style.backgroundImage = `url("${frame.firstElementChild.src}")`;
    zoom.style.backgroundPosition = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`;
    zoom.hidden = false;
  });
  frame.addEventListener("pointerleave", () => { zoom.hidden = true; });
  const select = box.querySelector("select");
  if (select) select.value = Math.max(0, p.variants.findIndex(v => v.stock));
  const update = () => {
    const v = p.variants[select ? Number(select.value) : 0];
    const qty = Number(box.querySelector(".qty input").value);
    const from = v.from ? "From " : "";
    box.querySelector(".price").textContent = v.price ? `${from}QAR ${v.price.toFixed(2)}` : "Price on request";
    box.querySelector(".total").textContent = v.price ? `Total: ${from}QAR ${(v.price * qty).toFixed(2)}` : "";
    box.querySelector(".status").textContent = v.stock ? (p.live ? "In stock" : "Check availability when ordering") : "Sold out";
    box.querySelector(".buy").hidden = box.querySelector(".actions-row").hidden = !v.stock;
    const cart = box.querySelector(".cart");
    cart.hidden = !v.price;
    cart.onclick = () => YBStore.add({ handle: p.handle, name: p.name + (many ? ` - ${v.title}` : ""), price: v.price, img: p.images[0], qty });
    box.querySelector(".wa").href = orderLink({ ...p, name: p.name + (many ? ` - ${v.title}` : ""), price: v.price, from: v.from }, qty);
  };
  showRelated(p);
  onQuantity(box, update);
  const mark = () => box.querySelectorAll(".pills button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === select.value));
  box.querySelectorAll(".pills button").forEach(b => b.onclick = () => { select.value = b.dataset.v; mark(); update(); });
  if (select) mark();
  select?.addEventListener("change", update);
  box.querySelectorAll(".thumbs button").forEach((button, i) =>
    button.addEventListener("click", () => { box.querySelector(".card img").src = p.images[i]; }));
  update();
});

// Related products: from the saved list, closest name matches first, then same type.
function showRelated(p) {
  const words = name => new Set((name.toLowerCase().match(/[a-z]{3,}/g) || []).filter(w => !["and", "for", "with", "the", "kids", "black", "blue", "green", "pink", "red"].includes(w)));
  const mine = words(p.name), type = typeOf(p.name);
  const score = x => [...words(x.name)].filter(w => mine.has(w)).length * 10 + (x.type === type ? 1 : 0);
  const pool = new Map(Object.keys(SAVED).flatMap(savedList).filter(x => x.handle !== p.handle).map(x => [x.handle, x]));
  const picks = [...pool.values()].sort((a, b) => score(b) - score(a)).slice(0, 4);
  const section = document.createElement("section");
  section.className = "related-products";
  section.innerHTML = `<h2>Related products</h2><ul class="cards">${picks.map(x => `<li class="pcard">
    <a href="product.html?p=${encodeURIComponent(x.handle)}"><span class="card"><img src="${esc(x.img)}" alt="" loading="lazy"></span><span class="name">${esc(x.name)}</span></a>
    <b>${x.price ? `${x.from ? "From " : ""}QAR ${x.price.toFixed(2)}` : "Price on request"}</b>
    ${x.stock ? `<a class="order" target="_blank" rel="noopener" href="${esc(orderLink(x, 1))}">Order</a>` : "<em>Sold out</em>"}</li>`).join("")}</ul>`;
  box.after(section);
}

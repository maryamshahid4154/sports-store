// Product listing shared by every page that has <main data-collection="shopify-handle">.
const main = document.querySelector("[data-collection]");
const $ = s => main.querySelector(s);
const handle = main.dataset.collection, PER_PAGE = 36;
let all = [], page = 1;

async function live() {
  const found = [];
  for (let n = 1; n <= 20; n++) {
    const res = await fetch(`https://chang.qa/collections/${handle}/products.json?limit=250&page=${n}`);
    if (!res.ok) throw new Error(res.status);
    const { products } = await res.json();
    found.push(...products);
    if (products.length < 250) break;
  }
  return found.map(p => {
    const prices = p.variants.map(v => Number(v.price));
    const color = p.options.find(o => /colou?r/i.test(o.name));
    const price = Math.min(...prices);
    // "Was" price: only when the feed gives a higher compare_at_price for the cheapest variant.
    const was = Math.max(0, ...p.variants.filter(v => Number(v.price) === price).map(v => Number(v.compare_at_price) || 0));
    return { was: was > price ? was : 0, handle: p.handle, name: p.title, price, from: new Set(prices).size > 1,
      img: p.images[0]?.src, stock: p.variants.some(v => v.available), colors: color?.values ?? [], type: p.product_type || "Other" };
  });
}
function group(title, key, values) {
  const counts = {};
  all.forEach(p => values(p).forEach(v => counts[v] = (counts[v] || 0) + 1));
  const rows = Object.keys(counts).sort().map(v => `<label><input type="checkbox" name="${key}" value="${esc(v)}"> ${esc(v)} (${counts[v]})</label>`);
  return rows.length ? `<details><summary>${title}</summary>${rows.join("")}</details>` : "";
}
function buildFilters() {
  const max = Math.ceil(Math.max(0, ...all.map(p => p.price)));
  $("form").innerHTML = `<details open><summary>Price</summary>
    <div class="range"><input type="range" data-for="min" min="0" max="${max}" value="0" aria-label="Lowest price"><input type="range" data-for="max" min="0" max="${max}" value="${max}" aria-label="Highest price"></div>
    <div class="fields">ر.ق <input type="number" name="min" min="0" placeholder="0" aria-label="From"> to <input type="number" name="max" min="0" placeholder="${max}" aria-label="To"></div></details>`
    + group("Availability", "stock", p => [p.stock ? "In stock" : "Out of stock"])
    + group("Color", "color", p => [...new Set(p.colors)])
    + group("Product type", "type", p => [p.type]);
}
function render() {
  const data = new FormData($("form"));
  const min = Number(data.get("min") || 0), max = Number(data.get("max") || Infinity);
  const stock = data.getAll("stock"), colors = data.getAll("color"), types = data.getAll("type");
  const list = all.filter(p => p.price >= min && p.price <= max
    && (!stock.length || stock.includes(p.stock ? "In stock" : "Out of stock"))
    && (!colors.length || p.colors.some(c => colors.includes(c)))
    && (!types.length || types.includes(p.type)));
  const sort = $(".bar select").value;
  if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "low" || sort === "high") list.sort((a, b) => (a.price - b.price) * (sort === "low" ? 1 : -1));
  const pages = Math.ceil(list.length / PER_PAGE);
  page = Math.min(page, pages || 1);
  $(".count").textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  $(".cards").innerHTML = shown.map(p => `<li class="pcard" data-handle="${esc(p.handle)}">
    <a href="product.html?p=${encodeURIComponent(p.handle)}"><span class="card">${!p.stock ? '<span class="badge out">Sold out</span>' : p.was ? '<span class="badge">Sale</span>' : ""}${p.img ? `<img src="${esc(p.img)}" alt="" width="800" height="1000" loading="lazy">` : ""}</span><span class="name">${esc(p.name)}</span></a>
    <div class="prices"><b>${p.from ? "From " : ""}QAR ${p.price.toFixed(2)}</b>${p.was ? `<s aria-label="Original price">QAR ${p.was.toFixed(2)}</s>` : ""}</div>
    ${p.stock ? `<div class="row">${stepper()}<a class="order" target="_blank" rel="noopener" href="${esc(orderLink(p, 1))}">Order</a></div>` : '<div class="row"><em>Sold out</em></div>'}</li>`).join("") || "<li>No products match these filters.</li>";
  $(".pages").innerHTML = pages > 1 ? Array.from({ length: pages }, (_, i) =>
    `<button type="button" ${i + 1 === page ? 'aria-current="page"' : ""}>${i + 1}</button>`).join("") : "";
}

$("form").addEventListener("input", e => {
  const form = $("form");
  if (e.target.type === "range") form.elements[e.target.dataset.for].value = e.target.value;
  page = 1; render();
});
$("form").addEventListener("submit", e => e.preventDefault());
onQuantity($(".cards"), input => {
  const card = input.closest(".pcard");
  card.querySelector(".order").href = orderLink(all.find(p => p.handle === card.dataset.handle), Number(input.value));
});
$(".bar select").addEventListener("change", () => { page = 1; render(); });
$(".pages").addEventListener("click", e => {
  if (!e.target.matches("button")) return;
  page = Number(e.target.textContent); render(); $(".bar").scrollIntoView();
});
// Filter panel: collapsible sidebar on desktop, slide-in drawer on small screens.
const mobile = matchMedia("(max-width: 48rem)"), toggleButton = $(".filter-toggle");
function setFilters(open) {
  if (mobile.matches) {
    main.classList.toggle("drawer-open", open);
    document.body.style.overflow = open ? "hidden" : "";
    if (open) $(".drawer-close").focus({ preventScroll: true });
  } else $(".layout").classList.toggle("filters-closed", !open);
  toggleButton.setAttribute("aria-expanded", open);
}
const isOpen = () => toggleButton.getAttribute("aria-expanded") === "true";
const closeDrawer = () => { if (mobile.matches && isOpen()) { setFilters(false); toggleButton.focus(); } };
toggleButton.addEventListener("click", () => setFilters(!isOpen()));
[".drawer-close", ".apply", ".backdrop"].forEach(s => $(s).addEventListener("click", closeDrawer));
$(".reset").addEventListener("click", () => { $("form").reset(); page = 1; render(); });
main.addEventListener("keydown", e => {
  if (e.key === "Escape") closeDrawer();
  if (e.key !== "Tab" || !main.classList.contains("drawer-open")) return;
  const items = [...$(".filters").querySelectorAll("button, input, summary")].filter(el => el.offsetParent);
  const edge = e.shiftKey ? items[0] : items.at(-1);
  if (document.activeElement === edge) { e.preventDefault(); (e.shiftKey ? items.at(-1) : items[0]).focus(); }
});
function syncLayout() {
  main.classList.remove("drawer-open");
  $(".layout").classList.remove("filters-closed");
  document.body.style.overflow = "";
  toggleButton.setAttribute("aria-expanded", !mobile.matches);
}
mobile.addEventListener("change", syncLayout);
syncLayout();

live().catch(() => {
  const list = savedList(handle);
  $(".note").hidden = false;
  $(".note").innerHTML = `The live catalogue couldn’t be loaded, so ${list.length ? "this is a saved, partial list." : "there are no products to show."}`;
  return list;
}).then(list => { all = list; buildFilters(); render(); });

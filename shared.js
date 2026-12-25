// Used by the listing pages and the product page.
const CDN = "https://chang.qa/cdn/shop/files/";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const typeOf = name => /scooter/i.test(name) ? "Scooters" : /pool/i.test(name) ? "Swimming Pool" : "Sport";
const savedList = key => (SAVED[key] || "").split("\n").filter(Boolean).map(line => {
  const [h, name, price, img, out] = line.split("|");
  return { handle: h, name, price: Number(price), from: price.startsWith("+"), img: CDN + img + (img.includes("?") ? "" : "?width=800"), stock: !out,
    colors: name.match(/\b(Black|Blue|Green|Pink|Red)\b/g) ?? [], type: typeOf(name) };
});
function orderLink(p, qty) {
  const total = p.price ? `${p.from ? "from " : ""}QAR ${(p.price * qty).toFixed(2)}` : "price on request";
  // The product link lets auth.js save the request under "My orders".
  const url = new URL(`product.html?p=${encodeURIComponent(p.handle)}`, location.href).href;
  return "https://wa.me/97459983718?text=" + encodeURIComponent(`Hello, I want to order: ${qty} × ${p.name} (${total}) - ${url}`);
}
const stepper = () => `<span class="qty"><button type="button" data-step="-1" aria-label="Decrease quantity">−</button><input type="number" value="1" min="1" max="99" aria-label="Quantity"><button type="button" data-step="1" aria-label="Increase quantity">+</button></span>`;
function onQuantity(root, update) {
  root.addEventListener("click", e => {
    const button = e.target.closest(".qty button");
    if (!button) return;
    const input = button.parentElement.querySelector("input");
    input.value = Math.min(99, Math.max(1, Number(input.value) + Number(button.dataset.step)));
    update(input);
  });
  root.addEventListener("change", e => {
    if (!e.target.matches(".qty input")) return;
    e.target.value = Math.min(99, Math.max(1, Math.round(Number(e.target.value)) || 1));
    update(e.target);
  });
}

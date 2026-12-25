// Cart, wishlist and checkout. Kept in this browser, seeded with sample items on first visit.
(() => {
  const catalog = [...new Map(Object.keys(SAVED).flatMap(savedList).filter(p => p.price && p.stock).map(p => [p.handle, p])).values()];
  const sample = key => catalog.slice(...(key === "yb_cart" ? [0, 3] : [3, 7])).map((p, i) => ({ handle: p.handle, name: p.name, price: p.price, img: p.img, qty: key === "yb_cart" && i === 1 ? 2 : 1 }));
  const memory = {};
  const read = key => { try { return JSON.parse(localStorage.getItem(key)) ?? sample(key); } catch { return memory[key] ?? sample(key); } };
  const write = (key, list) => { memory[key] = list; try { localStorage.setItem(key, JSON.stringify(list)); } catch {} };
  const root = document.querySelector("#store");
  if (!root) return;
  const view = root.dataset.view, key = view === "wishlist" ? "yb_wishlist" : "yb_cart";
  const money = n => "QAR " + n.toFixed(2);
  const link = x => `product.html?p=${encodeURIComponent(x.handle)}`;
  const sum = list => list.reduce((t, x) => t + x.price * x.qty, 0);

  write(key, read(key)); // keep the samples, so new items are added alongside them
  const count = list => list.reduce((t, x) => t + x.qty, 0);
  const summary = list => `<p><span>Subtotal</span><b>${money(sum(list))}</b></p><p><span>Delivery</span><b>Confirmed by the store</b></p>`;

  function renderCart(list) {
    const n = count(list);
    root.innerHTML = `<h1>Your cart <small>(${n} item${n === 1 ? "" : "s"})</small></h1>
      <div class="co-main"><ul class="store-list">${list.map((x, i) => `<li data-i="${i}">
        <a class="store-img" href="${link(x)}"><img src="${esc(x.img)}" alt=""></a>
        <div class="store-info"><a href="${link(x)}">${esc(x.name)}</a><span>${money(x.price)}</span><button type="button" data-act="remove">Remove</button></div>
        ${stepper().replace('value="1"', `value="${x.qty}"`)}
        <div class="line-end"><b>${money(x.price * x.qty)}</b><button type="button" data-act="later">Save for later</button></div></li>`).join("")}</ul>
        <p class="note-bar">Free installation on gym equipment anywhere in Doha.</p></div>
      <aside class="store-total"><h2>Order summary</h2>${summary(list)}
        <details><summary>Add promo code</summary><div class="promo"><input aria-label="Promo code" placeholder="Promo code"><button type="button" data-promo>Apply</button></div><small class="promo-msg" role="status"></small></details>
        <p class="grand"><span>Total</span><b>${money(sum(list))}</b></p>
        <a class="button" href="checkout.html">Proceed to checkout</a>
        <small>No account needed. Need help? <a href="contact.html">Contact us</a></small></aside>`;
  }

  const field = (label, name, extra = "", cls = "") => `<label class="${cls}">${label}<input name="${name}" ${extra}></label>`;
  const radio = (name, value, checked) => `<label class="choice"><input type="radio" name="${name}" value="${value}" ${checked ? "checked" : ""}> ${value}</label>`;
  function renderCheckout(list) {
    root.innerHTML = `<h1>Checkout</h1>
      <ol class="steps"><li><a href="#s-info">1. Information</a></li><li><a href="#s-ship">2. Delivery</a></li><li><a href="#s-pay">3. Payment</a></li><li><a href="#s-review">4. Review</a></li></ol>
      <form class="co-main co-form">
        <fieldset id="s-info"><legend>Contact information</legend>
          ${field("Email (optional)", "email", 'type="email" autocomplete="email"')}
          ${field("Mobile number", "phone", 'type="tel" autocomplete="tel" required pattern="[+0-9 ()\\-]{8,}" title="Enter at least 8 digits"')}</fieldset>
        <fieldset id="s-ship"><legend>Delivery address</legend>
          ${field("First name", "first", 'autocomplete="given-name" required', "half")}${field("Last name", "last", 'autocomplete="family-name" required', "half")}
          ${field("Street and building", "address", 'autocomplete="address-line1" required')}
          ${field("Apartment (optional)", "apartment", 'autocomplete="address-line2"')}
          ${field("City", "city", 'autocomplete="address-level2" value="Doha" required', "half")}${field("Zone", "zone", 'inputmode="numeric"', "half")}
          ${radio("delivery", "Home delivery", true)}${radio("delivery", "Store pickup")}</fieldset>
        <fieldset id="s-pay"><legend>Payment</legend>
          ${radio("payment", "Cash on delivery", true)}${radio("payment", "Card on delivery")}${radio("payment", "Bank transfer")}</fieldset>
        <fieldset id="s-review"><legend>Review</legend>
          <label>Order notes (optional)<textarea name="notes" rows="3"></textarea></label>
          <button class="button" type="submit">Place order on WhatsApp (${money(sum(list))})</button>
          <small role="status"></small></fieldset>
      </form>
      <aside class="store-total"><h2>Order summary</h2><ul>${list.map(x => `<li><img src="${esc(x.img)}" alt=""><span>${esc(x.name)}<small>Qty ${x.qty}</small></span><b>${money(x.price * x.qty)}</b></li>`).join("")}</ul>
        ${summary(list)}<p class="grand"><span>Total</span><b>${money(sum(list))}</b></p><a href="cart.html">Edit cart</a></aside>`;
    root.querySelector("form").addEventListener("submit", e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(e.target)), now = read(key);
      const text = ["Hello, I want to order:", ...now.map(x => `${x.qty} × ${x.name} (${money(x.price * x.qty)})`), `Total: ${money(sum(now))}`, "",
        `Name: ${d.first} ${d.last}`, `Phone: ${d.phone}`, d.email && `Email: ${d.email}`,
        `Address: ${[d.address, d.apartment, d.city, d.zone && "Zone " + d.zone].filter(Boolean).join(", ")}`,
        `Delivery: ${d.delivery}`, `Payment: ${d.payment}`, d.notes && `Notes: ${d.notes}`].filter(x => typeof x === "string").join("\n");
      window.open("https://wa.me/97459983718?text=" + encodeURIComponent(text), "_blank", "noopener");
      e.target.querySelector("[role=status]").textContent = "Press send in WhatsApp to complete your order.";
    });
  }

  function render() {
    const list = read(key);
    if (!list.length) {
      root.innerHTML = `<div class="store-empty"><p>Your ${view === "wishlist" ? "wishlist" : "cart"} is empty.</p><a class="button" href="best-sellers.html">Shop best sellers</a> <button type="button" data-act="reset">Show sample items</button></div>`;
      return;
    }
    if (view === "cart") return renderCart(list);
    if (view === "checkout") return renderCheckout(list);
    root.innerHTML = `<ul class="store-list">${list.map((x, i) => `<li data-i="${i}">
      <a class="store-img" href="${link(x)}"><img src="${esc(x.img)}" alt=""></a>
      <div class="store-info"><a href="${link(x)}">${esc(x.name)}</a><b>${money(x.price)}</b></div>
      <div class="store-acts"><button type="button" class="store-main" data-act="move">Add to cart</button><button type="button" data-act="remove">Remove</button></div></li>`).join("")}</ul>`;
  }
  root.addEventListener("click", e => {
    if (e.target.matches("[data-promo]")) { root.querySelector(".promo-msg").textContent = "Promo codes aren’t active yet."; return; }
    const act = e.target.dataset.act;
    if (!act) return;
    if (act === "reset") { write(key, sample(key)); return render(); }
    const list = read(key), [item] = list.splice(Number(e.target.closest("li").dataset.i), 1);
    write(key, list);
    if (act === "move") YBStore.add({ ...item, qty: 1 });
    if (act === "later") { const saved = read("yb_wishlist"); if (!saved.some(x => x.handle === item.handle && x.name === item.name)) write("yb_wishlist", [...saved, item]); }
    render();
  });
  onQuantity(root, input => {
    const list = read(key);
    list[Number(input.closest("li").dataset.i)].qty = Number(input.value);
    write(key, list); render();
  });
  render();
})();

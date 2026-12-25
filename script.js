const hero = document.querySelector(".hero");
const slides = [...hero.querySelectorAll(".slide")];
const dots = [...hero.querySelectorAll(".dot")];
const images = [...hero.querySelectorAll(".hero-media img")];
const play = hero.querySelector(".play");
let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
let autoplay;
let current = 0;

function show(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.classList.toggle("is-active", i === current);
    slide.inert = i !== current;
  });
  dots.forEach((dot, i) => dot.setAttribute("aria-current", i === current));
  images.forEach((image, i) => image.classList.toggle("is-active", i === current));
  schedule();
}

// Each change restarts the 6s wait, so a manual choice is never cut short.
function schedule() {
  clearTimeout(autoplay);
  if (playing) autoplay = setTimeout(() => show(current + 1), 6000);
}

dots.forEach((dot, i) => dot.addEventListener("click", () => show(i)));
hero.querySelectorAll(".arrow").forEach(arrow =>
  arrow.addEventListener("click", () => show(current + Number(arrow.dataset.step))));
hero.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") show(current - 1);
  if (e.key === "ArrowRight") show(current + 1);
});
let startX = 0;
hero.addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, { passive: true });
hero.addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
});

show(0);

// Shop by Category: reads the header menu, so links are edited in one place.
const groups = [...document.querySelectorAll(".mega > div")];
const tabs = document.querySelector(".tabs");
const tiles = document.querySelector(".tiles");

// Local photos are matched by category name. Categories without one keep the placeholder.
const PHOTOS = { "Free Weights": "dumbbells", "Weight Plates": "weight-plates", "Kettlebells": "kettlebells", "Benches & Racks": "benches-racks", "Multi-Gyms": "multi-gyms", "Cardio Machines": "cardio-machines", "Strength Accessories": "strength-accessories", "Core & Balance Trainers": "core-balance-trainers", "Jump Ropes": "jump-ropes" };

function showGroup(index) {
  [...tabs.children].forEach((tab, i) => tab.setAttribute("aria-pressed", i === index));
  tiles.replaceChildren(...[...groups[index].querySelectorAll("a")].map(source => {
    const item = document.createElement("li");
    const link = source.cloneNode(true);
    const photo = document.createElement("span");
    const img = document.createElement("img");
    img.alt = "";
    const file = PHOTOS[source.textContent];
    photo.dataset.initial = source.textContent[0];
    if (file) {
      img.onload = () => photo.classList.add("is-loaded");
      img.onerror = () => img.remove();
      img.src = `images/cat-${file}.jpg`;
      photo.append(img);
    }
    link.prepend(photo);
    item.append(link);
    return item;
  }));
  slideIndicator(tabs);
}

// Moves the underline to the active tab.
function slideIndicator(list) {
  const active = list.querySelector('[aria-pressed="true"]');
  if (!active) return;
  list.style.setProperty("--x", active.offsetLeft + "px");
  list.style.setProperty("--y", active.offsetTop + active.offsetHeight - 2 + "px");
  list.style.setProperty("--w", active.offsetWidth + "px");
}

groups.forEach((group, i) => {
  const tab = document.createElement("button");
  tab.type = "button";
  tab.textContent = group.querySelector("p").textContent;
  tab.addEventListener("click", () => showGroup(i));
  tabs.append(tab);
});
showGroup(0); // Gym & Fitness

// Shop by Activity: curved carousel.
{
  const arc = document.querySelector(".arc"), cards = [...arc.children], dots = document.querySelector(".arc-dots");
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const count = () => Math.round((arc.scrollWidth - arc.clientWidth) / step()) + 1;
  const paint = () => {
    const mid = arc.scrollLeft + arc.clientWidth / 2;
    cards.forEach(c => {
      const d = Math.max(-1, Math.min(1, (c.offsetLeft + c.offsetWidth / 2 - mid) / (arc.clientWidth / 2)));
      c.firstElementChild.style.transform = `perspective(900px) rotateY(${-d * 24}deg) scale(${0.94 + d * d * 0.14})`;
    });
    [...dots.children].forEach((b, i) => b.classList.toggle("on", i === Math.round(arc.scrollLeft / step())));
  };
  const go = i => arc.scrollTo({ left: i * step(), behavior: "smooth" });
  const build = () => {
    dots.replaceChildren(...Array.from({ length: count() }, (_, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.ariaLabel = `Slide ${i + 1}`; b.onclick = () => go(i);
      return b;
    }));
    paint();
  };
  document.querySelectorAll("[data-arc]").forEach(b => b.onclick = () => go(Math.round(arc.scrollLeft / step()) + Number(b.dataset.arc)));
  arc.addEventListener("scroll", paint, { passive: true });
  addEventListener("resize", build);
  build();
}

const pickShelf = document.querySelector(".picks .shelf");
const pickViewport = document.querySelector(".pick-viewport");
const pickTabs = [...document.querySelectorAll(".pick-tabs button")];
const pickSets = {
  0: [
    { handle: "pool-chlorine-tablets", name: "Pool Chlorine Tablets", price: "QAR 69.00", image: "https://chang.qa/cdn/shop/files/b40-13-0.png?v=1793845386&width=800" },
    { handle: "barbell-weightlifting-set-10kg", name: "Barbell Weightlifting Set 10KG", price: "QAR 75.00", image: "https://chang.qa/cdn/shop/files/b39-0-studio.png?v=1793828010&width=800" },
    { handle: "2-in-1-dumbbell-barbell-set-sc-80013", name: "Adjustable Dumbbell & Barbell Set", price: "From QAR 75.00", image: "https://chang.qa/cdn/shop/files/chang-uniform-cover-231.png?v=1793886804&width=800" },
    { handle: "4-in-1-dumbbell-set", name: "Multifunctional Dumbbell Set – 4-in-1", price: "From QAR 119.00", image: "https://chang.qa/cdn/shop/files/chang-sc-80372-complete-cover.png?v=1794045053&width=800" },
    { handle: "5-in-1-adjustable-dumbbell-set", name: "Adjustable 5-in-1 Dumbbell Set", price: "From QAR 135.00", image: "https://chang.qa/cdn/shop/files/chang-sc-80017-complete-cover.png?v=1794045086&width=800" }
  ],
  1: [
    { handle: "pvc-skipping-rope-lightweight-fitness-jump-rope-lx-767", name: "PVC Skipping Rope – Lightweight Fitness Jump Rope", price: "QAR 5.00", image: "https://chang.qa/cdn/shop/files/chang-sport-lx-767-blue-b16.png?v=1793711640&width=533" },
    { handle: "pvc-skipping-rope-fitness-jump-rope-lx-762", name: "PVC Skipping Rope – Fitness Jump Rope", price: "QAR 10.00", image: "https://chang.qa/cdn/shop/files/chang-sport-lx-762-purple-b16.png?v=1793711370&width=533" },
    { handle: "leg-stretcher-split-machine", name: "Leg Stretcher Split Machine – Adjustable Flexibility Training Equipment", price: "QAR 179.00", image: "https://chang.qa/cdn/shop/files/b39-2-studio.png?v=1793828211&width=533" },
    { handle: "foldable-stair-stepper", name: "Foldable Stair Stepper – Height Adjustable Vertical Climber", price: "QAR 279.00", image: "https://chang.qa/cdn/shop/files/stair-stepper.jpg?v=1793094096&width=533" },
    { handle: "upright-walking-treadmill", name: "Upright Walking Treadmill", price: "See product", image: "https://chang.qa/cdn/shop/files/b39-17-studio.png?v=1793829828&width=533" }
  ]
};
let pickSet = 0;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

function renderPicks() {
  pickShelf.innerHTML = pickSets[pickSet].map(product => `
    <a class="niche" href="product.html?p=${product.handle}">
      <span class="cell"><img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.parentElement.classList.add('no-photo');this.remove()"></span>
      <span class="tag"><b>${product.name}</b>${product.price}</span>
    </a>`).join("");
  pickViewport.scrollTo({ left: 0, behavior: "instant" });
}
// Continuous one-way loop. Items are cloned so the wrap point is invisible.
function loop(view, list, speed = 35) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { view.classList.add("loop"); return; }
  view.classList.add("loop");
  let span = 0, pos = 0, last = 0, hold = false;
  const watch = new MutationObserver(() => { pos = view.scrollLeft = 0; build(); });
  function build() {
    watch.disconnect();
    list.querySelectorAll("[data-clone]").forEach(c => c.remove());
    const items = [...list.children];
    if (!items.length) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const width = items.reduce((w, i) => w + i.offsetWidth + gap, 0);
    const copies = Math.ceil(view.clientWidth / width) + 1;
    for (let n = 0; n < copies; n++) items.forEach(item => {
      const c = item.cloneNode(true);
      c.dataset.clone = ""; c.setAttribute("aria-hidden", "true");
      (c.matches("a") ? [c] : c.querySelectorAll("a")).forEach(a => a.tabIndex = -1);
      list.append(c);
    });
    span = list.children[items.length].offsetLeft - items[0].offsetLeft;
    watch.observe(list, { childList: true });
  }
  list.addEventListener("load", e => e.target.parentElement.classList.add("is-loaded"), true);
  const pause = v => () => hold = v;
  view.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hold = true; });
  view.addEventListener("pointerleave", pause(false));
  ["touchstart", "focusin"].forEach(t => view.addEventListener(t, pause(true), { passive: true }));
  ["touchend", "touchcancel", "focusout"].forEach(t => view.addEventListener(t, pause(false)));
  requestAnimationFrame(function tick(now) {
    const dt = Math.min(now - last, 50) / 1000; last = now;
    if (span) {
      if (Math.abs(view.scrollLeft - pos) > 2) pos = view.scrollLeft; // swipe or arrow moved it
      if (!hold && !view.classList.contains("is-dragging")) pos += speed * dt;
      pos %= span;
      if (!view.classList.contains("is-dragging")) view.scrollLeft = pos;
    }
    requestAnimationFrame(tick);
  });
  addEventListener("resize", build);
  build();
}
function stepPicks(direction) {
  const card = pickShelf.querySelector(".niche");
  const step = card.offsetWidth + (parseFloat(getComputedStyle(pickShelf).columnGap) || 0);
  const first = pickShelf.querySelector("[data-clone]");
  const span = first ? first.offsetLeft - card.offsetLeft : 0;
  if (direction < 0 && pickViewport.scrollLeft < step) pickViewport.scrollLeft += span;
  pickViewport.scrollLeft += direction * step;
}
document.querySelectorAll("[data-pick-step]").forEach(button =>
  button.addEventListener("click", () => stepPicks(Number(button.dataset.pickStep))));
pickTabs.forEach((tab, i) => tab.addEventListener("click", () => {
  pickTabs.forEach(other => other.setAttribute("aria-pressed", other === tab));
  pickSet = i;
  renderPicks();
  slideIndicator(tab.parentElement);
}));
document.addEventListener("click", e => {
  const dot = e.target.closest(".look-dot");
  if (!dot) return;
  const figure = dot.closest(".look-tile");
  let card = figure.querySelector(".look-card");
  if (!card) {
    card = document.createElement("figcaption");
    card.className = "look-card";
    card.innerHTML = "<b></b><a>Shop now</a>";
    figure.append(card);
  }
  const open = dot.getAttribute("aria-expanded") === "true";
  document.querySelectorAll(".look-card").forEach(item => item.hidden = true);
  document.querySelectorAll(".look-dot").forEach(item => item.setAttribute("aria-expanded", "false"));
  if (!open) {
    card.querySelector("b").textContent = dot.dataset.label;
    card.querySelector("a").href = dot.dataset.url;
    card.hidden = false;
    dot.setAttribute("aria-expanded", "true");
  }
});

const tabLists = [tabs, document.querySelector(".pick-tabs")];
addEventListener("resize", () => tabLists.forEach(slideIndicator));
document.fonts.ready.then(() => tabLists.forEach(slideIndicator));
renderPicks();
loop(pickViewport, pickShelf);
loop(tiles, tiles, 30);
loop(document.querySelector(".arc"), document.querySelector(".arc"), 18);

// Gentle fade-up as sections scroll into view.
if (!calm && "IntersectionObserver" in window) {
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("is-seen");
    reveal.unobserve(entry.target);
  }), { threshold: 0.08 });
  document.querySelectorAll("main > section:not(.hero)").forEach(section => { section.classList.add("reveal"); reveal.observe(section); });
}

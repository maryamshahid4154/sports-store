// Shop The Look. The original dot-and-card grid stays as the fallback when WebGL is unavailable.
function closeLooks() {
  document.querySelectorAll(".look-card").forEach(card => card.hidden = true);
  document.querySelectorAll(".look-dot").forEach(dot => dot.setAttribute("aria-expanded", "false"));
}
document.addEventListener("click", e => {
  if (e.target.closest(".look-card")) return;
  const dot = e.target.closest(".look-dot");
  const open = dot?.getAttribute("aria-expanded") === "true";
  closeLooks();
  if (!dot || open) return;
  const card = dot.parentElement.querySelector(".look-card");
  card.querySelector("b").textContent = dot.dataset.label;
  card.querySelector("a").href = dot.dataset.url;
  card.hidden = false;
  dot.setAttribute("aria-expanded", "true");
});
document.addEventListener("keydown", e => { if (e.key === "Escape") closeLooks(); });

(() => {
  const sec = document.querySelector(".look"), grid = sec && sec.querySelector(".look-grid");
  if (!grid || !window.THREE) return;
  const T = THREE, cv = document.createElement("canvas"), dpr = Math.min(devicePixelRatio || 1, 2);
  let rd; try { rd = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: false }); } catch (e) { return; }
  const names = { gym: "HOME GYM", catch: "CATCH", basketball: "HOOPS", beach: "BEACH", tabletennis: "PING PONG", boxing: "BOXING", badminton: "BADMINTON", garden: "GARDEN", yoga: "YOGA" };
  const looks = [...grid.querySelectorAll(".look-tile")].map(f => { const s = f.querySelector("img").src;
    return { src: s, key: /look-(\w+)\./.exec(s)[1], name: names[/look-(\w+)\./.exec(s)[1]] || "LOOK", items: [...f.querySelectorAll(".look-dot")].map(d => ({ l: d.dataset.label, u: d.dataset.url })) }; });
  const N = looks.length, BASE = new T.Color(.933, .953, .976), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lx = document.createElement("div"); lx.className = "lx"; lx.tabIndex = 0; lx.setAttribute("role", "region"); lx.setAttribute("aria-label", "Shop the look gallery");
  lx.innerHTML = '<div class="lx-tags" aria-live="polite"></div><div class="lx-title" aria-hidden="true"></div><div class="lx-ui"><div class="lx-rule"><i></i></div><button type="button" class="lx-btn" data-d="-1" aria-label="Previous look">&larr;</button><button type="button" class="lx-btn" data-d="1" aria-label="Next look">&rarr;</button></div>';
  lx.prepend(cv); grid.before(lx);
  const tags = lx.querySelector(".lx-tags"), title = lx.querySelector(".lx-title"), tick = lx.querySelector(".lx-rule i");

  const U = { uRes: { value: new T.Vector2() }, uCW: { value: 0 }, uM: { value: 1 } };
  const vs = `uniform vec2 uRes; uniform float uCW,uM,uX,uS; varying vec2 vUv; varying vec2 vSize;
  float top(float d,float M){return uRes.y*((M>1.?.26:.12)-.03*smoothstep(.30,.45,abs(d)*M));}
  void main(){ float W=uRes.x,H=uRes.y; vUv=uv; float M=uM;
    float bb=M>1.?.60:.58; float bot=H*(bb-.135*smoothstep(.12,.39,abs(uX)*M));
    float tc=top(uX,1.); if(M>1.) tc=H*(.12-.03*smoothstep(.30,.45,abs(uX)*M));
    vSize=vec2(uCW,bot-tc)*uS;
    float vx=W*(.5+uX)+position.x*uCW*uS; float tp=H*((M>1.?.12:.12)-.03*smoothstep(.30,.45,abs((vx-W*.5)/W)*M));
    float y=(tp+bot)*.5-position.y*(bot-tp)*uS;
    gl_Position=projectionMatrix*vec4(vx,y,0.,1.); }`;
  const fs = `precision highp float; uniform sampler2D uTex; uniform float uLoaded,uRev,uSeed,uH,uAsp; varying vec2 vUv; varying vec2 vSize;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){ vec2 p=(vUv-.5)*vSize; float r=.048*vSize.x; vec2 q=abs(p)-vSize*.5+r;
    float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r; float a=1.-smoothstep(-.8,.8,d);
    float ca=vSize.x/vSize.y; vec2 s=ca>uAsp?vec2(1.,uAsp/ca):vec2(ca/uAsp,1.);
    vec2 uv=(vUv-.5)*s+.5; vec3 c=uLoaded>.5?texture2D(uTex,uv).rgb:vec3(.84,.87,.92);
    vec2 g=floor(vUv*vec2(5.,7.)); float t=h(g+uSeed)*.92+.04;
    if(t>uRev) c=vec3(.80,.84,.91);
    else if(t>uRev-.12){ vec2 cc=((g+.5)/vec2(5.,7.)-.5)*s+.5; c=mix(c,texture2D(uTex,cc).rgb*.8,.85); }
    c*=1.+.08*uH; gl_FragColor=vec4(c,a); }`;
  const dummy = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1), geo = new T.PlaneGeometry(1, 1, 48, 1);
  const loader = new T.TextureLoader(); loader.setCrossOrigin("anonymous");
  const mats = looks.map(l => { const u = { uTex: { value: dummy }, uLoaded: { value: 0 }, uAsp: { value: 1 } };
    loader.load((window.LOOK_IMG && window.LOOK_IMG[l.key]) || l.src, tx => { tx.minFilter = T.LinearFilter; u.uTex.value = tx; u.uAsp.value = tx.image.width / tx.image.height; u.uLoaded.value = 1; }); return u; });
  const scene = new T.Scene(), cam = new T.OrthographicCamera(0, 1, 0, 1, -1, 1), meshes = [];
  for (let c = 0; c < N * 3; c++) { const m = mats[c % N];
    const u = Object.assign({}, U, m, { uX: { value: 0 }, uS: { value: 1 }, uRev: { value: 0 }, uH: { value: 0 }, uSeed: { value: Math.random() * 50 } });
    const mesh = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, transparent: true, side: T.DoubleSide }));
    mesh.frustumCulled = false; mesh.u = u; mesh.v = false; mesh.t0 = 0; scene.add(mesh); meshes.push(mesh); }

  let W = 1, H = 1, P = .1786, CWw = .174, span = N * 3 * P, pos = 0, target = 0, cur = -1, vis = true, hov = -1, fr = 0, started = false;
  const ro = new ResizeObserver(() => { W = lx.clientWidth; H = lx.clientHeight; const mob = W < 760;
    CWw = mob ? .34 : .174; P = mob ? .352 : .1786; span = N * 3 * P; U.uM.value = mob ? 1.6 : 1; U.uCW.value = CWw * W; U.uRes.value.set(W, H);
    rd.setPixelRatio(dpr); rd.setSize(W, H, false);
    cam.right = W; cam.bottom = H; cam.updateProjectionMatrix(); }); ro.observe(lx);
  new IntersectionObserver(e => vis = e[0].isIntersecting).observe(lx);

  const C = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", R = n => Array.from({ length: n }, () => C[Math.random() * 36 | 0]).join("");
  function setCur(i) { cur = i; const l = looks[i];
    tags.innerHTML = `<span class="lx-cap">${l.name} &middot; ${String(i + 1).padStart(2, "0")}/${String(N).padStart(2, "0")}</span>` + l.items.map(x => `<a href="${x.u}">&#8599; ${x.l}</a>`).join("");
    tick.style.left = i / (N - 1) * 100 + "%"; }
  const step = d => target = (Math.round(target / P) + d) * P;
  const hit = (cx, cy) => { if (cy < H * .08 || cy > H * .66) return -1; let b = -1;
    meshes.forEach((m, c) => { if (Math.abs(cx - W * (.5 + m.x)) < CWw * W / 2) b = c; }); return b; };
  const ov = document.createElement("div"); ov.className = "lx-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Look details"); ov.hidden = true;
  ov.innerHTML = '<button type="button" class="lx-x">CLOSE</button><div class="lx-pic"><img alt=""><div class="lx-blk"></div></div><div class="lx-info"><p class="lx-no"></p><h3></h3><p class="lx-hint">Shop the gear in this look</p><ul></ul></div>';
  document.body.append(ov);
  const oi = ov.querySelector("img"), ob = ov.querySelector(".lx-blk"); let ot = [];
  function openLook(i) { const l = looks[i], f = grid.querySelectorAll(".look-tile img")[i];
    oi.src = l.src; oi.alt = f.alt; ov.querySelector(".lx-no").textContent = "LOOK " + String(i + 1).padStart(2, "0");
    ov.querySelector("h3").textContent = l.name; ov.querySelector("ul").innerHTML = l.items.map(x => `<li><a href="${x.u}">&#8599; ${x.l}</a></li>`).join("");
    ob.innerHTML = "<i></i>".repeat(35); ot.forEach(clearTimeout); ot = [...ob.children].map(b => setTimeout(() => b.remove(), 300 + Math.random() * 700));
    ov.hidden = false; requestAnimationFrame(() => ov.classList.add("on")); ov.querySelector(".lx-x").focus(); }
  function closeOv() { if (ov.hidden) return; ov.classList.remove("on"); setTimeout(() => { ov.hidden = true; lx.focus(); }, 700); }
  ov.querySelector(".lx-x").addEventListener("click", closeOv);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeOv(); });
  let down = null, moved = false;
  cv.addEventListener("pointerdown", e => { down = { x: e.clientX, t: target }; moved = false; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; });
  cv.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect();
    if (down) { const dx = e.clientX - down.x; if (Math.abs(dx) > 5) moved = true; target = down.t - dx / W * 1.1; }
    else { hov = hit(e.clientX - r.left, e.clientY - r.top); cv.style.cursor = hov < 0 ? "grab" : "pointer"; } });
  cv.addEventListener("pointerup", e => { const r = cv.getBoundingClientRect(); cv.style.cursor = "grab";
    if (down && !moved) { const c = hit(e.clientX - r.left, e.clientY - r.top); if (c >= 0) openLook(c % N); }
    down = null; });
  cv.addEventListener("pointerleave", () => hov = -1);
  cv.addEventListener("wheel", e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) && !e.shiftKey) return; e.preventDefault();
    target += (e.deltaX || e.deltaY) * .00042 * (W < 760 ? 2 : 1); }, { passive: false });
  lx.addEventListener("keydown", e => { if (e.key === "ArrowRight") { step(1); e.preventDefault(); } if (e.key === "ArrowLeft") { step(-1); e.preventDefault(); } });
  lx.querySelectorAll(".lx-btn").forEach(b => b.addEventListener("click", () => step(+b.dataset.d)));

  let last = performance.now() / 1000;
  function frame() { requestAnimationFrame(frame); if (!vis) return;
    const now = performance.now() / 1000, dt = Math.min(now - last, .1); last = now;
    pos += (target - pos) * (1 - Math.pow(.88, dt * 30));
    let best = 0, bd = 9;
    meshes.forEach((m, c) => { const x = ((c * P - pos) % span + span * 1.5) % span - span / 2; m.x = x; const u = m.u; u.uX.value = x;
      const v = Math.abs(x) < .62; if (v && !m.v) m.t0 = now + (started ? Math.random() * .12 : .2 + Math.abs(x) * .8); m.v = v;
      u.uRev.value = v ? clamp((now - m.t0) / .75, 0, 1) : 0;
      u.uS.value += ((hov === c ? 1.015 : 1) - u.uS.value) * .2; u.uH.value = (u.uS.value - 1) / .015;
      if (Math.abs(x) < bd) { bd = Math.abs(x); best = c % N; } });
    if (best !== cur) setCur(best);
    if (Math.abs(target - pos) > .004) { if (++fr % 3 === 0) title.textContent = R(2 + (Math.random() * 2 | 0)) + " " + R(3 + (Math.random() * 2 | 0)); }
    else title.textContent = looks[cur].name;
    rd.setClearColor(0x000000, 0); rd.clear(); rd.render(scene, cam); started = true; }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(frame);
})();

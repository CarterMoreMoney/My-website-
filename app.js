{
const $ = s => document.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const INK = "#111112";
const col = p => COLLECTIONS.find(c => c.id === p.in);
const paint = p => { const c = col(p); return { wall: p.wall || c.wall, on: c.light && !p.wall ? "#ffffff" : INK }; };
const tone = p => { const t = paint(p); return `--c:${t.wall};--t:${t.on}`; };
const within = (p, id) => p.in === id || (p.also || []).includes(id);
const find = id => PIECES.find(p => p.id === id);
const esc = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
const price = p => p.stock ? "Sample photo" : p.sample ? "Trend sample" : p.sold ? "Sold" : p.price == null ? "Ask for price" : `${SHOP.currency} ${p.price.toLocaleString()}`;
const wa = text => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;

/* ---------- pictures: real photo, or a drawing until it is uploaded ---------- */
const missing = new Set();
const drawing = p => `<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#d-${p.draw}"/></svg>`;
const full = p => p.brand && !p.name.startsWith(p.brand) ? `${p.brand} ${p.name}` : p.name;
const label = p => p.brand || p.state ? `<span class="label">${esc([p.brand, p.state].filter(Boolean).join(", "))}</span>` : "";
const drawnNote = p => p.stock ? "This is a stock photo for testing. Ask us if we have this one." : p.sample ? "This is a drawing for testing. It isn’t for sale yet." : p.drawn ? "This picture is a drawing. Ask us for a photo of the real piece." : "";
const pic = p => `<span class="pic ${p.cut ? "cut" : p.whole ? "photo whole" : "photo"}" style="${tone(p)}" data-p="${p.id}">${
  missing.has(p.id) ? drawing(p) : `<img src="images/${esc(p.photo)}" alt="" ${p.focus ? `style="object-position:${p.focus}"` : ""} ${p.rail ? "" : "loading=lazy"}>`}</span>`;
document.addEventListener("error", e => {
  const box = e.target.tagName === "IMG" && e.target.closest(".pic");
  if (box) { missing.add(box.dataset.p); box.innerHTML = drawing(find(box.dataset.p)); }
}, true);

/* ---------- the rail: every piece is a pendulum ---------- */
const rail = $("#rail"), hung = PIECES.filter(p => p.rail).sort((a, b) => a.rail - b.rail);
const HANGER = '<svg viewBox="0 0 300 104" aria-hidden="true"><path d="M150 46V34c0-8 14-9 14-20a14 14 0 0 0-28-2M150 46 48 92q-8 8 4 8h196q12 0 4-8z"/></svg>';
const CLIPS = '<svg viewBox="0 0 300 104" aria-hidden="true"><path d="M150 58V34c0-8 14-9 14-20a14 14 0 0 0-28-2M62 62h176M84 62v14M216 62v14"/><path style="fill:var(--on)" d="M76 76h16v24H76zM208 76h16v24h-16z"/></svg>';
rail.innerHTML = hung.map(p => {
  const wear = p.hanger;
  return `<li><button class="swing ${wear ? "on-hanger" : "clipped"} ${p.cut ? "" : "print"} ${p.draw === "glasses" ? "small" : ""}" data-room="${p.id}" aria-label="See ${esc(p.name)} and more ${esc(col(p).name.toLowerCase())}">${wear ? HANGER : CLIPS}<img src="images/${p.photo}" alt=""></button></li>`;
}).join("");
const items = [...rail.children].map((li, i) => ({ li, el: li.firstChild, a: 0, v: 0, x: calm ? 0 : innerWidth * .9 + i * 90, vx: 0, f: 1 + (i % 3) * .12 }));
let last = 0, lastLeft = 0, lastSpeed = 0, running = false, cur = -1;

function step(t) {
  const dt = Math.min(.032, (t - last) / 1000 || .016); last = t;
  const left = rail.scrollLeft, speed = (left - lastLeft) / dt, push = Math.max(-26000, Math.min(26000, (speed - lastSpeed) / dt));
  lastLeft = left; lastSpeed = speed;
  let energy = Math.abs(speed);
  for (const o of items) {
    const ax = -o.x * 42 - o.vx * 9.5; o.vx += ax * dt; o.x += o.vx * dt;
    const force = push * .0011 - speed * .0016 - ax * .0016;            // the hook moves, the cloth lags behind
    o.v += (-o.a * 34 * o.f - o.v * 2.1 + force) * dt; o.a += o.v * dt;
    o.a = Math.max(-.6, Math.min(.6, o.a));
    o.el.style.transform = `translateX(${o.x.toFixed(1)}px) rotate(${o.a.toFixed(4)}rad)`;
    energy += Math.abs(o.v) * 40 + Math.abs(o.a) * 400 + Math.abs(o.x);
  }
  if (energy > .6) requestAnimationFrame(step); else running = false;
}
const wake = () => { if (!running && !calm) { running = true; last = performance.now(); lastLeft = rail.scrollLeft; lastSpeed = 0; requestAnimationFrame(step); } };

const pitch = () => items[0].li.offsetWidth;
function sync() {
  const i = Math.max(0, Math.min(items.length - 1, Math.round(rail.scrollLeft / pitch())));
  if (i === cur) return;
  const p = hung[i], c = paint(p), now = $(".now");
  document.documentElement.style.setProperty("--wall", c.wall);
  document.documentElement.style.setProperty("--on", c.on);
  $("#nowname").textContent = p.name;
  $("#nowlink").textContent = `Shop ${col(p).name.toLowerCase()}`; $("#nowlink").dataset.go = p.in;
  now.style.setProperty("--dir", i > cur ? "24px" : "-24px");
  now.classList.remove("swap"); void now.offsetWidth; now.classList.add("swap");
  $("#prev").disabled = i === 0; $("#next").disabled = i === items.length - 1;
  $("#prev").style.opacity = i === 0 ? .3 : 1; $("#next").style.opacity = i === items.length - 1 ? .3 : 1;
  cur = i;
}
const goTo = i => rail.scrollTo({ left: i * pitch(), behavior: calm ? "auto" : "smooth" });
rail.addEventListener("scroll", () => { wake(); sync(); }, { passive: true });
$("#prev").onclick = () => goTo(cur - 1); $("#next").onclick = () => goTo(cur + 1);
rail.addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); goTo(Math.max(0, Math.min(items.length - 1, cur + d))); } });
let grab = null, dragged = false;
rail.addEventListener("pointerdown", e => { dragged = false; if (e.pointerType === "mouse" && e.button === 0) grab = { x: e.clientX, l: rail.scrollLeft }; });
addEventListener("pointermove", e => {
  if (!grab) return; const d = e.clientX - grab.x;
  if (Math.abs(d) > 5) { dragged = true; rail.classList.add("drag"); }
  if (dragged) rail.scrollLeft = grab.l - d;
});
addEventListener("pointerup", () => { if (!grab) return; grab = null; if (dragged) { const i = Math.round(rail.scrollLeft / pitch()); goTo(i); setTimeout(() => rail.classList.remove("drag"), 450); } });
rail.addEventListener("click", e => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
/* brushing past a piece with the mouse nudges it */
rail.addEventListener("pointermove", e => { if (grab || e.pointerType !== "mouse") return; const o = items.find(o => o.el.contains(e.target)); if (o) { o.v -= Math.max(-14, Math.min(14, e.movementX)) * .012; wake(); } });
sync(); wake();

/* ---------- shop: filter and search ---------- */
let pick = "all", saved = [], shown = 24;
try { saved = JSON.parse(localStorage.getItem("tv-saved") || "[]").filter(find); } catch {}
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.5 2.5 12 2.5 8.4 2.5 5.5 4.7 3.5 7.2 3.5c2 0 3.7 1 4.8 3 1.100-2 2.800-3 4.800-3 2.500 0 4.700 2 4.700 4.900 0 3.600-2.500 7.100-9.500 12.100z"/></svg>';
const heart = p => `<button class="heart" data-save="${p.id}" aria-pressed="${saved.includes(p.id)}" aria-label="Save ${esc(p.name)}">${HEART}</button>`;
function toggleSave(id) {
  saved = saved.includes(id) ? saved.filter(s => s !== id) : [id, ...saved];
  try { localStorage.setItem("tv-saved", JSON.stringify(saved)); } catch {}
  document.querySelectorAll(`[data-save="${id}"]`).forEach(b => { b.setAttribute("aria-pressed", saved.includes(id)); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); });
  if (pick === "saved") move(draw); else chips();
}
const chip = (id, name, c) => `<button data-f="${id}" aria-pressed="${pick === id}" style="${c ? `--c:${c.wall};--t:${c.light ? "#fff" : INK}` : ""}">${name}</button>`;
const chips = () => $("#filters").innerHTML = chip("all", "Everything") + chip("saved", `Saved ${saved.length}`) + COLLECTIONS.map(c => chip(c.id, c.name, c)).join("");
const card = (p, wide, to, style = "") => `<div class="card ${wide ? "wide" : ""}" style="${style}"><button class="open" data-${to}="${p.id}">${pic(p)}<strong>${esc(p.name)}</strong>${label(p)}<span class="price">${price(p)}</span></button>${heart(p)}</div>`;
/* the full shop takes turns between collections, so the first page shows a bit of everything */
const MIXED = (() => { const seen = {}; return PIECES.map((p, i) => [seen[p.in] = (seen[p.in] || 0) + 1, i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]); })();
/* searching "nike" with nothing in stock offers that brand */
const brandHit = q => BRANDS.map((b, i) => q.length && q.every(w => b.name.toLowerCase().replace("’", "").includes(w.replace(/['’]/g, ""))) ? `<div class="none"><button class="btn" data-brandopen="${i}">Ask us about ${esc(b.name)}</button></div>` : "").join("");
function draw() {
  const q = $("#q").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list = (pick === "all" && !q.length ? MIXED : PIECES).filter(p => (pick === "all" || (pick === "saved" ? saved.includes(p.id) : within(p, pick))) && q.every(w => `${p.name} ${p.brand || ""} ${p.in} ${p.words || ""} ${p.note || ""}`.toLowerCase().includes(w)));
  chips();
  $("#more").hidden = list.length <= shown; $("#more").textContent = `Show more (${list.length - shown} left)`;
  $("#status").textContent = list.length ? `${list.length} ${list.length === 1 ? "piece" : "pieces"}` : "";
  $("#grid").innerHTML = list.slice(0, shown).map((p, i) => card(p, list.length > 8 && i % 7 === 0, pick === "all" ? "room" : "open", `view-transition-name:c-${p.id}`)).join("")
    || (pick === "saved" && !q.length ? `<div class="none"><p>Nothing saved yet. Tap the heart on any piece to keep it here.</p><button class="btn" data-all>See everything</button></div>` : "") || brandHit(q) + `<div class="none"><p>Nothing here matches that. Ask us and we’ll look for it.</p><a class="btn wa" target="_blank" rel="noopener" href="${wa(`Hi ThriftVintage, I'm looking for: ${$("#q").value.trim()}`)}">Ask on WhatsApp</a></div>`;
}
const move = fn => document.startViewTransition && !calm ? document.startViewTransition(fn) : fn();
function choose(id, scroll) {
  pick = id; shown = 24; $("#q").value = ""; move(draw);
  if (scroll) $("#shop").scrollIntoView();
}
$("#filters").onclick = e => { const f = e.target.dataset.f; if (f) { choose(f); $(`[data-f=${f}]`)?.focus({ preventScroll: true }); } };
$("#grid").addEventListener("click", e => { if (e.target.dataset.brandopen) showBrand(+e.target.dataset.brandopen); if (e.target.matches("[data-all]")) choose("all"); });
$("#more").onclick = () => { const n = shown; shown += 24; draw(); $("#grid").children[n]?.querySelector("button").focus({ preventScroll: true }); };
$("#q").oninput = () => { shown = 24; pick = "all"; draw(); };
$("#nowlink").onclick = e => { e.preventDefault(); enter(e.target.dataset.go, null, e); };
$("#find").onclick = () => { $("#shop").scrollIntoView(); $("#q").focus({ preventScroll: true }); };
draw();

/* ---------- one piece ---------- */
const sheet = $("#piece"), bagBox = $("#bag");
const X = '<button class="round x" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
/* one piece from each of three other collections, different for every piece */
const matches = p => { const n = PIECES.indexOf(p), others = COLLECTIONS.filter(c => c.id !== p.in); return [0, 1, 2].map(k => { const list = PIECES.filter(x => x.in === others[(n + k * 2) % others.length].id); return list[(n + k) % list.length]; }); };
function show(id) {
  const p = find(id), one = p.sizes.length === 1;
  sheet.innerHTML = `${X}${pic(p)}<form class="info" method="dialog"><h2 id="pname">${esc(p.name)}</h2>${label(p)}
    ${p.note ? `<p>${esc(p.note)}</p>` : ""}${drawnNote(p) ? `<p>${drawnNote(p)}</p>` : ""}${p.more ? `<div class="views" role="group" aria-label="More photos">${[p.photo, ...p.more].map((f, i) => `<button type="button" data-view="${esc(f)}" aria-label="Photo ${i + 1}"><img src="images/${esc(f)}" alt=""></button>`).join("")}</div>` : ""}<p><strong>${price(p)}</strong></p>
    ${p.sizes.length ? `<fieldset class="sizes"><legend>${one ? "Size" : p.in === "sneakers" ? "Size you want (EU)" : p.in === "jeans" ? "Waist size you want" : "Size you want"}</legend><div>${p.sizes.map(s => `<label><input type="radio" name="size" value="${esc(s)}" ${one ? "checked" : ""}><span>${esc(s)}</span></label>`).join("")}</div></fieldset>` : ""}
    <p class="need" role="alert" hidden>Pick a size first.</p>
    <div class="acts"><button class="btn" type="button" id="add" ${p.sold ? "disabled" : ""}>${p.sold ? "Sold" : "Add to bag"}</button>${heart(p).replace('class="heart"', 'class="heart big" type="button"')}</div></form>
    <div class="with"><h3>Goes well with</h3><div>${matches(p).map(m => `<button data-open="${m.id}">${pic(m)}<span>${esc(m.name)}</span></button>`).join("")}</div></div>`;
  sheet.scrollTop = 0;
  sheet.querySelector(".views")?.addEventListener("click", e => { const b = e.target.closest("[data-view]"); if (b) sheet.querySelector(".pic img").src = `images/${b.dataset.view}`; });
  $("#add").onclick = () => {
    const size = sheet.querySelector("[name=size]:checked")?.value || "";
    if (p.sizes.length && !size) { sheet.querySelector(".need").hidden = false; return; }
    const from = sheet.querySelector(".pic img, .pic svg"), r = from.getBoundingClientRect(), copy = from.cloneNode(true);
    const line = bag.find(b => b.id === id && b.size === size);
    line ? line.n++ : bag.push({ id, size, n: 1 });
    sheet.close(); save(); fly(copy, r, tone(p));
  };
  if (!sheet.open) sheet.showModal();
}
function fly(el, r, style) {
  const btn = $(".room[open] .bagbtn") || $("#openbag"), bump = () => { btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump"); };
  if (calm) return;
  const t = btn.getBoundingClientRect(); el.setAttribute("class", "flyer");
  ($(".room[open]") || document.body).append(el); el.style.cssText = `${style};left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  const dx = t.left + t.width / 2 - r.left - r.width / 2, dy = t.top + t.height / 2 - r.top - r.height / 2;
  el.animate([{ transform: "none" }, { transform: `translate(${dx * .35}px,${dy * .35 - 50}px) rotate(-14deg) scale(.6)`, offset: .45 }, { transform: `translate(${dx}px,${dy}px) rotate(12deg) scale(.06)` }], { duration: 750, easing: "cubic-bezier(.5,0,.6,1)" })
    .finished.finally(() => { el.remove(); bump(); });
}

/* ---------- bag, kept in this browser ---------- */
let bag = [];
try { bag = JSON.parse(localStorage.getItem("tv-bag") || "[]").filter(b => find(b.id) && b.n > 0); } catch {}
function save() { try { localStorage.setItem("tv-bag", JSON.stringify(bag)); } catch {} count(); }
function count() { const n = bag.reduce((s, b) => s + b.n, 0); document.querySelectorAll("[data-count]").forEach(b => { b.textContent = n; b.parentNode.setAttribute("aria-label", `Bag, ${n} ${n === 1 ? "piece" : "pieces"}`); }); }
function message() {
  const lines = bag.map(b => { const p = find(b.id); return `${b.n} x ${full(p)}${b.size ? `, size ${b.size}` : ""}${p.price != null ? ` (${price(p)})` : ""}`; });
  return `Hi ThriftVintage, I'd like to order:\n\n${lines.join("\n")}\n\nPlease confirm the price and how I can get them.`;
}
function drawBag() {
  const known = bag.length && bag.every(b => find(b.id).price != null), sum = bag.reduce((s, b) => s + b.n * (find(b.id).price || 0), 0);
  bagBox.innerHTML = `${X}<h2 id="bagtitle">Your bag</h2>` + (bag.length ? `<ul>${bag.map((b, i) => { const p = find(b.id); return `<li>${pic(p)}<div><strong>${esc(p.name)}</strong><br>${b.size ? `Size ${esc(b.size)}, ` : ""}${b.size ? price(p).toLowerCase() : price(p)}<div class="qty"><button data-q="${i},-1" aria-label="One less ${esc(p.name)}">−</button><b>${b.n}</b><button data-q="${i},1" aria-label="One more ${esc(p.name)}">+</button></div></div></li>`; }).join("")}</ul>
    <div class="bagfoot"><p>${known ? `<strong>Total ${SHOP.currency} ${sum.toLocaleString()}</strong>` : "We’ll confirm prices with you on WhatsApp."}</p><a class="btn wa" target="_blank" rel="noopener" href="${wa(message())}">Order on WhatsApp</a></div>`
    : `<div class="bagempty"><p>Nothing in here yet. Pick something from the shop and it’ll wait for you here.</p><button class="btn" data-close>Go to the shop</button></div>`);
}
bagBox.addEventListener("click", e => {
  const q = e.target.dataset.q; if (!q) return;
  const [i, d] = q.split(",").map(Number); bag[i].n += d; if (bag[i].n < 1) bag.splice(i, 1);
  save(); drawBag(); (bagBox.querySelector(`[data-q="${i},${d}"]`) || bagBox.querySelector("[data-close]")).focus();
});
const openBag = () => { drawBag(); bagBox.showModal(); };
$("#openbag").onclick = openBag;
count();
$("#chat").href = wa("Hi ThriftVintage, I have a question.");

document.addEventListener("click", e => {
  const s = e.target.closest("[data-save]"); if (s) return toggleSave(s.dataset.save);
  const o = e.target.closest("[data-open]"); if (o) return sheet.open ? move(() => show(o.dataset.open)) : show(o.dataset.open);
  if (e.target.closest("[data-close]")) { const d = e.target.closest("dialog"); d.close(); if (e.target.matches(".bagempty .btn") && !room.open) $("#shop").scrollIntoView(); return; }
  const go = e.target.closest("[data-room]"); if (go) return enter(find(go.dataset.room).in, go.dataset.room, e);
  if (e.target.tagName === "DIALOG") { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close(); }
});

/* ---------- front photos: panels wipe to a new look, one at a time ---------- */
{
  const box = $("#panels"), lead = ["racing-jacket", "puma-bucket", "fair-isle"], rank = l => (lead.indexOf(l.piece) + 1) || 9, pics = LOOKS.filter(l => find(l.piece)).sort((a, b) => rank(a) - rank(b)), hold = $("#hold"); let next = 3, turn = 0, paused = calm;
  box.innerHTML = [0, 1, 2].map(i => pics[i % pics.length]).map(l => `<button data-room="${l.piece}"><i><img src="images/${esc(l.photo)}" alt=""></i><span>${esc(full(find(l.piece)))}</span></button>`).join("");
  const seen = () => innerWidth < 700 ? 1 : 3;
  const swap = async () => {
    if (paused || document.hidden || scrollY > innerHeight || document.querySelector("dialog[open]")) return;
    const b = box.children[turn++ % seen()], p = b.firstChild, l = pics[next++ % pics.length], img = new Image(); img.alt = ""; img.src = `images/${l.photo}`;
    try { await img.decode(); } catch { return; }
    p.append(img); b.dataset.room = l.piece; b.lastChild.textContent = full(find(l.piece));
    img.animate([{ clipPath: "inset(100% 0 0 0)", transform: "scale(1.12)" }, { clipPath: "inset(0)", transform: "none" }], { duration: 1100, easing: "cubic-bezier(.7,0,.15,1)" }).finished.then(() => { while (p.children.length > 1) p.firstChild.remove(); });
  };
  if (calm) hold.hidden = true; else setInterval(swap, 2800);
  hold.onclick = () => { paused = !paused; hold.setAttribute("aria-pressed", paused); hold.setAttribute("aria-label", paused ? "Play the photos" : "Pause the photos"); hold.querySelector("path").setAttribute("d", paused ? "M8 5l11 7-11 7z" : "M9 6v12M15 6v12"); };
}

/* the small logo appears once the big one has scrolled away */
new IntersectionObserver(e => $(".bar").classList.toggle("past", !e[0].isIntersecting), { rootMargin: "-60px 0px 0px" }).observe($("#masthead"));

/* ---------- contents ---------- */
{
  const first = c => PIECES.find(p => within(p, c.id) && p.photo && !p.cut) || PIECES.find(p => within(p, c.id) && p.photo), img = $("#tocpic img");
  $("#toc").innerHTML = COLLECTIONS.map(c => { const n = PIECES.filter(p => within(p, c.id)).length; return `<li><button data-toc="${c.id}"><b>${esc(c.name)}</b><span>${n}<span class="vh"> pieces</span></span></button></li>`; }).join("");
  const peek = e => { const b = e.target.closest("[data-toc]"), p = b && first(COLLECTIONS.find(c => c.id === b.dataset.toc)); if (!p) return; img.src = `images/${p.photo}`; img.parentNode.style.cssText = tone(p); img.style.objectFit = p.cut || p.whole ? "contain" : ""; };
  $("#toc").onclick = e => { const b = e.target.closest("[data-toc]"); if (b) enter(b.dataset.toc, null, e); };
  $("#toc").onpointerover = peek; $("#toc").addEventListener("focusin", peek);
  peek({ target: $('[data-toc="jackets"]') });
}

/* ---------- lookbook ---------- */
$("#looks").innerHTML = LOOKS.filter(l => find(l.piece)).map((l, i) => { const p = find(l.piece); return `<li><button data-room="${p.id}"><img src="images/${esc(l.photo)}" alt="${esc(l.alt)}" ${i > 1 ? "loading=lazy" : ""}><span>${esc(full(p))}</span></button></li>`; }).join("");

/* ---------- build a look ---------- */
const SLOTS = [["cap", "cap", ["caps"]], ["eyes", "shades", ["spectacles"]], ["top", "top", ["thrift", "hoodies", "tees", "polos", "jackets"]], ["gem", "jewellery", ["jewellery"]], ["shoes", "sneakers", ["sneakers"]], ["bagslot", "bag", ["bags"]], ["feet", "socks", ["socks"]]]
  .map(([cls, word, from], i) => ({ cls, word, list: PIECES.filter(p => from.includes(p.in) && p.cut && !p.sold), at: 0, turn: 0 })).filter(s => s.list.length);
const board = $("#board"), BOARDS = ["#8fb4cf", "#f0a9b8", "#f2c94c", "#b5dcc4", "#ffa27f", "#c3b2ea"]; let boardAt = 0;
board.innerHTML = SLOTS.map((s, i) => `<button class="slot ${s.cls}" data-slot="${i}"><img alt=""></button>`).join("");
const chosen = s => s.list[s.at];
function place(s, i) { const b = board.children[i], p = chosen(s); b.firstChild.src = `images/${p.photo}`; b.setAttribute("aria-label", `Swap ${s.word}. Now: ${p.name}`); }
function lookDone() {
  const names = SLOTS.map(s => chosen(s).name);
  $("#lookstatus").textContent = `Your look: ${names.join(", ")}`;
  $("#sendlook").href = `https://wa.me/?text=${encodeURIComponent(`What do you think of this look from ThriftVintage?\n\n${names.join("\n")}`)}`;
  for (const [cls, box] of [["top", "#looksizes"], ["shoes", "#lookshoes"]]) { const s = SLOTS.find(s => s.cls === cls); $(box).closest("fieldset").hidden = !s || chosen(s).sizes.length < 2; }
}
function spin(s, i, turns, by) {
  const mine = ++s.turn, img = board.children[i].firstChild; let n = 0;
  const tick = () => {
    if (mine !== s.turn) return;
    s.at = (s.at + (n === 0 ? by : 1)) % s.list.length; n++; place(s, i);
    const end = n >= turns;
    if (!calm) img.animate(end ? [{ transform: "translateY(-46px) rotate(-9deg)", opacity: .2 }, { transform: "translateY(7px) rotate(4deg)", opacity: 1, offset: .55 }, { transform: "rotate(-2deg)", offset: .8 }, { transform: "none" }] : [{ transform: "translateY(-26px)", opacity: .3 }, { transform: "translateY(14px)", opacity: 1 }], { duration: end ? 520 : 85, easing: "ease-out" });
    if (end) lookDone(); else setTimeout(tick, 80 + n * 14);
  };
  tick();
}
board.onclick = e => { const b = e.target.closest(".slot"); if (b) { const i = +b.dataset.slot; spin(SLOTS[i], i, 1, 1); } };
$("#shuffle").onclick = () => {
  boardAt = (boardAt + 1) % BOARDS.length; board.style.setProperty("--b", BOARDS[boardAt]);
  SLOTS.forEach((s, i) => spin(s, i, calm ? 1 : 4 + i * 2, 1 + Math.floor(Math.random() * Math.max(1, s.list.length - 1))));
  if (innerWidth < 900) board.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
};
const radios = (name, list) => list.map(z => `<label><input type="radio" name="${name}" value="${z}"><span>${z}</span></label>`).join("");
$("#looksizes").innerHTML = radios("looksize", ALL_SIZES); $("#lookshoes").innerHTML = radios("shoesize", SHOE_SIZES);
const sizeFor = s => { const z = chosen(s).sizes; return z.length > 1 ? $(`[name=${s.cls === "shoes" ? "shoesize" : "looksize"}]:checked`)?.value : z[0] || ""; };
$("#looksizes").onchange = $("#lookshoes").onchange = () => $("#lookneed").hidden = true;
$("#addlook").onclick = () => {
  const gap = SLOTS.find(s => sizeFor(s) === undefined);
  if (gap) { $("#lookneed").hidden = false; $(`[name=${gap.cls === "shoes" ? "shoesize" : "looksize"}]`).focus(); return; }
  SLOTS.forEach((s, i) => {
    const p = chosen(s), z = sizeFor(s), line = bag.find(b => b.id === p.id && b.size === z);
    line ? line.n++ : bag.push({ id: p.id, size: z, n: 1 });
    const img = board.children[i].firstChild, copy = img.cloneNode(), r = img.getBoundingClientRect(); setTimeout(() => fly(copy, r, ""), i * 90);
  });
  save();
};
SLOTS.forEach(place); lookDone();
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); SLOTS.forEach(s => s.list.forEach(p => new Image().src = `images/${p.photo}`)); } }, { rootMargin: "400px" }).observe(board);

/* ---------- sneakers: each pair drops in and squashes on landing ---------- */
const kicks = PIECES.filter(p => p.in === "sneakers" && p.cut && !p.sold).slice(0, 5), shoe = $("#shoe"), shadow = $("#shadow");
$("#pairs").innerHTML = kicks.map((p, i) => `<button data-pair="${i}" aria-label="${esc(p.name)}" style="background:${paint(p).wall}"><img src="images/${esc(p.photo)}" alt="" loading="lazy"></button>`).join("");
function stomp(i, quiet) {
  const p = kicks[i]; $("#kicks").style.setProperty("--k", paint(p).wall);
  shoe.firstChild.src = `images/${p.photo}`; shoe.setAttribute("aria-label", `See ${p.name} and more sneakers`);
  $("#kickname").textContent = p.name; $("#kicknote").textContent = p.note || "";
  shoe.dataset.room = $("#kickopen").dataset.open = p.id;
  [...$("#pairs").children].forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  if (calm || quiet) return;
  const o = { duration: 760, easing: "linear" };
  shoe.firstChild.animate([{ transform: "translateY(-120%) rotate(-24deg)", easing: "cubic-bezier(.6,0,.9,.6)" }, { transform: "none", offset: .42, easing: "ease-out" }, { transform: "scale(1.07,.84)", offset: .52, easing: "ease-out" }, { transform: "translateY(-9%) scale(.98,1.04) rotate(-3deg)", offset: .7, easing: "ease-in" }, { transform: "scale(1.02,.96)", offset: .86 }, { transform: "none" }], o);
  shadow.animate([{ transform: "scale(.35)", opacity: .1 }, { transform: "scale(1)", opacity: 1, offset: .42 }, { transform: "scale(1.08)", offset: .52 }, { transform: "scale(.86)", opacity: .7, offset: .7 }, { transform: "scale(1)", opacity: 1 }], o);
}
$("#pairs").onclick = e => { const b = e.target.closest("[data-pair]"); if (b) stomp(+b.dataset.pair); };
if (kicks.length) { stomp(0, true); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); stomp(0); } }, { threshold: .5 }).observe($("#stage")); } else $("#kicks").remove();

/* ---------- shop by brand ---------- */
$("#wallof").innerHTML = BRANDS.map((b, i) => `<li><button data-brand="${i}" style="--c:${b.wall}"><span>${esc(b.name)}</span><img class="${b.full ? "full" : ""}" src="images/${esc(b.photo)}" alt="" loading="lazy"></button></li>`).join("");
function showBrand(i) {
  const b = BRANDS[i], mine = PIECES.filter(p => p.brand === b.name && !p.sold); let kind = b.kinds[0];
  const sizes = () => KINDS[kind].sizes.length ? `<fieldset class="sizes"><legend>Size${kind === "sneakers" ? " (EU)" : ""}</legend><div>${radios("bsize", ["Not sure", ...KINDS[kind].sizes])}</div></fieldset>` : "";
  const seen = () => { const c = COLLECTIONS.find(c => c.id === KINDS[kind].shop), n = c ? PIECES.filter(p => within(p, c.id) && !p.sold).length : 0; return n ? `<button type="button" class="btn line" data-see="${c.id}">See all ${esc(c.name.toLowerCase())} in the shop (${n})</button>` : ""; };
  sheet.innerHTML = `${X}<form class="ask" method="dialog" style="--c:${b.wall}"><h2 id="pname">${esc(b.name)}</h2>
    ${mine.length ? `<h3>In the shop now</h3><div class="mine">${mine.map(p => `<button type="button" data-open="${p.id}">${pic(p)}<span>${esc(p.name)}</span></button>`).join("")}</div>` : ""}
    <fieldset class="kinds"><legend>What are you looking for?</legend><div>${b.kinds.map((k, n) => `<label><input type="radio" name="kind" value="${k}" ${n ? "" : "checked"}><span><img src="images/${KINDS[k].photo}" alt="">${KINDS[k].name}</span></label>`).join("")}</div></fieldset>
    <div id="bseen">${seen()}</div>
    <div id="bsizes">${sizes()}</div>
    <fieldset class="sizes"><legend>Condition</legend><div>${radios("cond", ["Either", "New", "Pre-owned"])}</div></fieldset>
    <a class="btn wa" id="askbrand" target="_blank" rel="noopener">Ask on WhatsApp</a></form>`;
  const val = n => sheet.querySelector(`[name=${n}]:checked`)?.value;
  const first = () => ["bsize", "cond"].forEach(n => { if (!val(n)) { const r = sheet.querySelector(`[name=${n}]`); if (r) r.checked = true; } });
  const link = () => { first(); const s = val("bsize"), c = val("cond");
    $("#askbrand").href = wa(`Hi ThriftVintage, do you have ${b.name} ${KINDS[kind].name.toLowerCase()}?${s && s !== "Not sure" ? `\nSize: ${s}` : ""}\nCondition: ${c === "Either" ? "new or pre-owned" : c.toLowerCase()}`); };
  sheet.querySelector(".ask").onchange = e => { if (e.target.name === "kind") { kind = e.target.value; $("#bsizes").innerHTML = sizes(); $("#bseen").innerHTML = seen(); } link(); };
  $("#bseen").onclick = e => { const b = e.target.closest("[data-see]"); if (b) enter(b.dataset.see, null, e); };
  link(); sheet.scrollTop = 0; if (!sheet.open) sheet.showModal();
}
$("#wallof").onclick = e => { const b = e.target.closest("[data-brand]"); if (b) showBrand(+b.dataset.brand); };

/* ---------- shades fall as you scroll ---------- */
const dropBox = $("#drop"), shades = $("#fall");
function falling() {
  const r = dropBox.getBoundingClientRect(), k = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight) || 0)), h = shades.parentNode.offsetHeight, w = innerWidth;
  if (r.bottom < 0 || r.top > innerHeight) return;
  const phone = w < 800;
  shades.style.transform = `translateY(${k * k * h * (phone ? .42 : .5)}px) rotate(${-30 + k * 384}deg)`;
}
if (!calm) { addEventListener("scroll", falling, { passive: true }); addEventListener("resize", falling); falling(); }

/* ---------- magnifier ---------- */
const cloth = $("#cloth"), lens = $("#lens"), ZOOM = 2.3; let lx = .56, ly = .42;
function look() {
  const w = cloth.clientWidth, h = cloth.clientHeight, d = lens.offsetWidth, b = 6;
  lens.style.transform = `translate(${lx * w - d / 2}px,${ly * h - d / 2}px)`;
  lens.style.backgroundSize = `${w * ZOOM}px ${h * ZOOM}px`;
  lens.style.backgroundPosition = `${d / 2 - b - lx * w * ZOOM}px ${d / 2 - b - ly * h * ZOOM}px`;
}
const aim = e => { const r = cloth.getBoundingClientRect(); lx = Math.max(.05, Math.min(.95, (e.clientX - r.left) / r.width)); ly = Math.max(.05, Math.min(.95, (e.clientY - r.top) / r.height)); look(); };
let holding = false;
cloth.addEventListener("pointerdown", e => { if (e.target === lens) { holding = true; lens.setPointerCapture(e.pointerId); } else aim(e); });
cloth.addEventListener("pointermove", e => { if (holding || e.pointerType === "mouse") aim(e); });
for (const n of ["pointerup", "pointercancel"]) cloth.addEventListener(n, () => holding = false);
lens.addEventListener("keydown", e => { const m = { ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[e.key]; if (m) { e.preventDefault(); lx = Math.max(.05, Math.min(.95, lx + m[0])); ly = Math.max(.05, Math.min(.95, ly + m[1])); look(); } });
new ResizeObserver(look).observe(cloth);

/* ---------- collection pages: each has its own link, such as #caps, and the back button closes it ---------- */
const room = $("#room"), isRoom = h => COLLECTIONS.some(c => c.id === h), here = () => location.hash.slice(1);
let first = null, from = null, stepped = false;
function enter(id, piece, e) {
  first = piece; from = e && e.clientX ? [e.clientX, e.clientY] : [innerWidth / 2, innerHeight / 2];
  if (sheet.open) sheet.close();
  if (here() === id) return drawRoom(id);
  if (room.open) { location.replace("#" + id); } else { stepped = true; location.hash = id; }
}
function drawRoom(id) {
  const c = COLLECTIONS.find(c => c.id === id), all = PIECES.filter(p => within(p, id) && !p.sold);
  const list = [...all.filter(p => p.id === first), ...all.filter(p => p.id !== first)], fresh = !room.open;
  room.style.setProperty("--rw", c.wall); room.style.setProperty("--ro", c.light ? "#fff" : INK);
  room.innerHTML = `<div class="roombar"><button class="round" data-leave aria-label="Back to the main page"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h2 id="roomname">${esc(c.name)}</h2><button class="bagbtn" data-bag>Bag <b data-count></b></button></div>
    <div class="roomin"><p>${list.length ? `${list.length} ${list.length === 1 ? "piece" : "pieces"} in the shop. Tap one to pick a size or add it to your bag.` : "Nothing here right now. Ask us and we’ll look for it."}</p>
    <div class="grid">${list.map((p, i) => card(p, i === 0 && list.length > 2, "open")).join("")}</div>
    <div class="askmore"><h3>Can’t find the one you want?</h3><a class="btn wa" target="_blank" rel="noopener" href="${wa(`Hi ThriftVintage, I'm looking for ${c.name.toLowerCase()}. What else do you have?`)}">Ask about more ${esc(c.name.toLowerCase())}</a></div>
    <nav class="rooms" aria-label="Other collections"><h3>More to look at</h3><div>${COLLECTIONS.filter(x => x.id !== id).map(x => { const p = PIECES.find(p => p.in === x.id && !p.sold); return p ? `<button data-to="${x.id}">${pic(p)}<span>${esc(x.name)}</span></button>` : ""; }).join("")}</div></nav></div>`;
  count();
  if (fresh) room.showModal(); room.scrollTop = 0;
  if (!calm) {
    const [x, y] = from || [innerWidth / 2, innerHeight / 2];
    if (fresh) room.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(150vmax at ${x}px ${y}px)` }], { duration: 620, easing: "cubic-bezier(.5,0,.2,1)" });
    room.querySelectorAll(".roomin > .grid .pic").forEach((el, i) => el.firstElementChild.animate([{ transform: "translateY(-50px) rotate(-8deg)", opacity: 0 }, { transform: "translateY(6px) rotate(3deg)", opacity: 1, offset: .6 }, { transform: "none" }], { duration: 560, delay: (fresh ? 220 : 0) + Math.min(i, 8) * 70, fill: "backwards", easing: "ease-out" }));
  }
}
function leave() { if (stepped) history.back(); else { history.replaceState(null, "", location.pathname + location.search); route(); } }
function route() {
  const h = here();
  if (isRoom(h)) drawRoom(h);
  else { stepped = false; first = null; if (room.open) { if (sheet.open) sheet.close(); room.close(); } }
}
room.addEventListener("click", e => {
  if (e.target.closest("[data-leave]")) leave();
  else if (e.target.closest("[data-bag]")) openBag();
  else { const t = e.target.closest("[data-to]"); if (t) enter(t.dataset.to, null, e); }
});
room.addEventListener("cancel", e => { if (e.target === room) { e.preventDefault(); leave(); } });
addEventListener("hashchange", route); route();
}

/* 3D for the shop: turns each cut-out picture into a rounded, lit shape.
   No library needed. If a browser can't do WebGL, the flat version stays. */
{
const TV = window.TV, TAU = Math.PI * 2, calm = TV.calm;

/* ---------- small matrix helpers (column major) ---------- */
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const size = s => new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]);
const rx = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
const ry = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const rz = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const all = (...m) => m.reduce(mul);
const lens = (fov, asp) => { const f = 1 / Math.tan(fov / 2), n = .1, r = 60; return new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); };

const VERT = `#version 300 es
in vec3 p; in vec3 n; in vec2 uv; uniform mat4 M, VP; uniform float time, wave, bend, floorY, mirror; uniform vec2 span; out vec3 N, W; out vec2 U;
void main(){ vec3 q = p; float k = clamp((span.x - p.y) / span.y, 0., 1.); k *= k;
  q.z += sin(p.x * 2.2 + p.y * 3.1 + time * 1.7) * wave * k; q.x += bend * k;
  vec4 w = M * vec4(q, 1.); N = mat3(M) * n; if (mirror > .5) { w.y = 2. * floorY - w.y; N.y = -N.y; }
  W = w.xyz; U = uv; gl_Position = VP * w; }`;
const FRAG = `#version 300 es
precision highp float; in vec3 N, W; in vec2 U; uniform sampler2D map; uniform vec3 tint, wall, eye; uniform float textured, gloss, fog, mirror, floorY; out vec4 o;
void main(){ vec3 c = tint; float a = 1.;
  if (textured > .5) { vec4 t = texture(map, U); a = clamp((t.a - .5) / max(fwidth(t.a), .001) + .5, 0., 1.); if (a < .04) discard; c = t.rgb / max(t.a, .01); }
  vec3 n = normalize(N), v = normalize(eye - W), l = normalize(vec3(-.45, .75, .7)), h = normalize(l + v);
  float d = max(dot(n, l), 0.), s = pow(max(dot(n, h), 0.), mix(12., 70., gloss)) * mix(.06, .6, gloss), rim = pow(1. - abs(dot(n, v)), 3.);
  c = c * (.56 + .58 * d) + s + rim * .1 * wall;
  c = mix(c, wall, fog); if (mirror > .5) c = mix(c, wall, clamp(.72 + (floorY - W.y) * .4, 0., 1.));
  o = vec4(c, a); }`;

const canvasQuality = new WeakMap();
class View {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) throw Error("no webgl"); this.canvas = canvas;
    const pr = this.pr = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(pr, sh); }
    ["p", "n", "uv"].forEach((a, i) => gl.bindAttribLocation(pr, i, a)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
    this.u = {}; for (const k of ["M", "VP", "time", "wave", "bend", "floorY", "mirror", "span", "map", "tint", "wall", "eye", "textured", "gloss", "fog"]) this.u[k] = gl.getUniformLocation(pr, k);
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); this.lost = true; canvas.dispatchEvent(new Event("gone")); });
  }
  mesh(P, N, U, I, tex) {
    const gl = this.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    [[P, 3], [N, 3], [U, 2]].forEach(([d, n], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
    return { vao, count: I.length, tex };
  }
  /* a round bar that follows a list of points */
  tube(pts, r, closed) {
    const P = [], N = [], U = [], I = [], S = 10, L = pts.length;
    pts.forEach((c, i) => {
      const a = pts[closed ? (i + L - 1) % L : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % L : Math.min(L - 1, i + 1)];
      let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], m = Math.hypot(...t) || 1; t = t.map(v => v / m);
      const up = Math.abs(t[1]) > .92 ? [0, 0, 1] : [0, 1, 0];
      let s = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]]; m = Math.hypot(...s); s = s.map(v => v / m);
      const q = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]];
      for (let k = 0; k < S; k++) { const g = k / S * TAU, n = [0, 1, 2].map(j => Math.cos(g) * s[j] + Math.sin(g) * q[j]); P.push(...n.map((v, j) => c[j] + v * r)); N.push(...n); U.push(0, 0); }
    });
    for (let i = 0; i < (closed ? L : L - 1); i++) for (let k = 0; k < S; k++) { const a = i * S + k, b = i * S + (k + 1) % S, c = ((i + 1) % L) * S + k, d = ((i + 1) % L) * S + (k + 1) % S; I.push(a, c, b, b, c, d); }
    return this.mesh(P, N, U, I);
  }
  disc(r, h) {
    const P = [0, 0, 0], N = [0, 1, 0], U = [0, 0], I = [], S = 72;
    for (let i = 0; i <= S; i++) { const x = Math.cos(i / S * TAU), z = Math.sin(i / S * TAU); P.push(x * r, 0, z * r, x * r, 0, z * r, x * r, -h, z * r); N.push(0, 1, 0, x, 0, z, x, 0, z); U.push(0, 0, 0, 0, 0, 0); }
    for (let i = 0; i < S; i++) { const a = 1 + i * 3, b = a + 3; I.push(0, b, a, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2); }
    return this.mesh(P, N, U, I);
  }
  /* picture -> puffed shape. The outline is filled like a balloon, so middles are thick and edges round off. */
  async puff(src, box, thick, flat) {
    const img = new Image(); img.src = src; await img.decode();
    const gl = this.gl, k = Math.min(1, 900 / Math.max(img.width, img.height)), cv = document.createElement("canvas"), cx = cv.getContext("2d");
    cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cx.drawImage(img, 0, 0, cv.width, cv.height);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const asp = img.width / img.height, w = box.h ? box.h * asp : box.w, h = w / asp, G = 120, gw = asp > 1 ? G : Math.max(12, Math.round(G * asp)), gh = asp > 1 ? Math.max(12, Math.round(G / asp)) : G;
    const small = document.createElement("canvas"), sx = small.getContext("2d", { willReadFrequently: true }); small.width = gw + 1; small.height = gh + 1; sx.drawImage(cv, 0, 0, gw + 1, gh + 1);
    const px = sx.getImageData(0, 0, gw + 1, gh + 1).data, W = gw + 1, H = gh + 1, inside = new Uint8Array(W * H); let f = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) { const x = i % W, y = i / W | 0; inside[i] = px[i * 4 + 3] > 120 && x && y && x < gw && y < gh ? 1 : 0; }
    for (let r = 0; r < 520; r++) for (let y = 1; y < gh; y++) for (let x = 1; x < gw; x++) { const i = y * W + x; if (inside[i]) f[i] += 1.85 * ((f[i - 1] + f[i + 1] + f[i - W] + f[i + W] + 1) / 4 - f[i]); }
    let top = 0; f.forEach(v => top = Math.max(top, v));
    const z = f.map(v => Math.min(1, Math.sqrt(v / top) * (flat ? 1.7 : 1.15)) * thick);
    /* soften the flat top so the light rolls over it */
    for (let r = 0; r < 3; r++) for (let y = 1; y < gh; y++) for (let x = 1; x < gw; x++) { const i = y * W + x; if (inside[i]) z[i] = (z[i] * 2 + z[i - 1] + z[i + 1] + z[i - W] + z[i + W]) / 6; }
    /* bring the outline in to a thin rim */
    let ring = Uint8Array.from(inside, v => v ? 0 : 1); const RIM = [.03, .3, .52, .69, .82, .92];
    for (const k of RIM) { const grown = ring.slice(); for (let y = 1; y < gh; y++) for (let x = 1; x < gw; x++) { const i = y * W + x; if (!ring[i] && (ring[i - 1] || ring[i + 1] || ring[i - W] || ring[i + W])) { grown[i] = 1; z[i] = Math.min(z[i], thick * k); } } ring = grown; }
    for (let r = 0; r < 2; r++) for (let y = 1; y < gh; y++) for (let x = 1; x < gw; x++) { const i = y * W + x; if (inside[i] && inside[i - 1] && inside[i + 1] && inside[i - W] && inside[i + W]) z[i] = (z[i] * 2 + z[i - 1] + z[i + 1] + z[i - W] + z[i + W]) / 6; }
    const P = [], N = [], U = [], I = [], dx = w / gw, dy = h / gh;
    for (const side of [1, -1]) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, l = z[y * W + Math.max(0, x - 1)], r = z[y * W + Math.min(gw, x + 1)], t = z[Math.max(0, y - 1) * W + x], b = z[Math.min(gh, y + 1) * W + x];
      let n = [(l - r) / (2 * dx), (b - t) / (2 * dy), 1]; const m = Math.hypot(...n);
      P.push((x / gw - .5) * w, -y / gh * h, z[i] * side); N.push(n[0] / m, n[1] / m, side / m); U.push(x / gw, y / gh);
    }
    for (let s = 0; s < 2; s++) for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const a = s * W * H + y * W + x, b = a + 1, c = a + W, d = c + 1; s ? I.push(a, b, c, b, d, c) : I.push(a, c, b, b, c, d); }
    return Object.assign(this.mesh(P, N, U, I, tex), { w, h });
  }
  begin(eye, target, fov, wall, floorY, time) {
    const gl = this.gl, c = this.canvas, dpr = Math.min(devicePixelRatio || 1, 2) * (canvasQuality.get(c) || 1), w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.useProgram(this.pr);
    const pitch = Math.atan2(eye[1] - target[1], eye[2] - target[2]), aside = Math.atan2(eye[0] - target[0], eye[2] - target[2]);
    gl.uniformMatrix4fv(this.u.VP, false, all(lens(fov, w / Math.max(1, h)), rx(pitch), ry(-aside), move(-eye[0], -eye[1], -eye[2])));
    gl.uniform3fv(this.u.eye, eye); gl.uniform3fv(this.u.wall, wall); gl.uniform1f(this.u.floorY, floorY); gl.uniform1f(this.u.time, time); gl.uniform1i(this.u.map, 0);
  }
  draw(m, M, o = {}) {
    if (!m) return; const gl = this.gl, u = this.u; gl.bindVertexArray(m.vao); gl.uniformMatrix4fv(u.M, false, M);
    gl.uniform1f(u.textured, m.tex ? 1 : 0); if (m.tex) gl.bindTexture(gl.TEXTURE_2D, m.tex);
    gl.uniform3fv(u.tint, o.tint || [.07, .07, .08]); gl.uniform1f(u.gloss, o.gloss ?? .15); gl.uniform1f(u.fog, o.fog || 0);
    gl.uniform1f(u.wave, o.wave || 0); gl.uniform1f(u.bend, o.bend || 0); gl.uniform2f(u.span, 0, m.h || 1);
    for (const f of o.flip === false ? [0] : [0, 1]) { gl.uniform1f(u.mirror, f); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0); }
  }
}
const rgb = (el, name) => { const m = getComputedStyle(el).getPropertyValue(name).match(/[\d.]+|#\w+/g) || ["#8fb4cf"]; if (m[0][0] === "#") return [1, 3, 5].map(i => parseInt(m[0].slice(i, i + 2), 16) / 255); return m.slice(0, 3).map(v => v / 255); };
/* run a drawing loop only while its canvas is on screen */
const loop = (canvas, frame) => {
  let on = false, last = 0, slow = .016, n = 0;
  const tick = t => {
    if (!on || document.hidden) { on = false; return; }
    const dt = (t - last) / 1000; last = t; frame(t / 1000, Math.min(.25, dt));
    /* slower phones get a lighter picture; if that isn't enough, the flat version returns */
    slow += (Math.min(.5, dt) - slow) * .06;
    if (++n > 30 && slow > .03 && !window.KEEP_3D) { n = 0; slow = .016; const q = canvasQuality.get(canvas) || 1; if (q > .5) canvasQuality.set(canvas, q * .7); else if (dt > .07) { on = false; near = false; canvas.dispatchEvent(new Event("gone")); return; } }
    requestAnimationFrame(tick);
  };
  let near = false; const go = () => { if (near && !on && !document.hidden) { on = true; last = performance.now(); requestAnimationFrame(tick); } };
  new IntersectionObserver(e => { near = e[0].isIntersecting; if (near) go(); else on = false; }).observe(canvas); document.addEventListener("visibilitychange", go);
};
const shape = p => p.draw === "sneaker" ? [{ w: 1.62 }, .27, true, .45] : p.draw === "cap" ? [{ w: 1.45 }, .4, false, .15] : p.draw === "glasses" ? [{ w: 1.6 }, .05, true, 1] : p.draw === "purse" ? [{ w: 1.6 }, .2, false, .7]
  : p.draw === "necklace" ? [{ w: 1.35 }, .04, true, .8] : p.draw === "socks" ? [{ h: 1.4 }, .13, false, .05] : p.in === "jeans" ? [{ h: 1.6 }, .15, false, .1] : [{ h: 1.6 }, .21, false, .1];

/* ---------- the round clothes rack ---------- */
try {
  const hero = document.querySelector(".hero"), canvas = document.createElement("canvas"); canvas.className = "gl"; canvas.setAttribute("aria-hidden", "true");
  const v = new View(canvas); hero.insertBefore(canvas, TV.rail); hero.classList.add("is3d"); canvas.addEventListener("gone", () => { hero.classList.remove("is3d"); canvas.remove(); });
  const n = TV.hung.length, R = Math.max(2.4, n * .275), TOP = 1.25, FLOOR = -.98, ringPts = r => Array.from({ length: 80 }, (_, i) => [Math.sin(i / 80 * TAU) * r, 0, Math.cos(i / 80 * TAU) * r]);
  const ring = v.tube(ringPts(R), .035, true), pole = v.tube([[0, 0, 0], [0, FLOOR - TOP, 0]], .05), spoke = v.tube([[0, 0, 0], [0, 0, R]], .022), base = v.disc(.75, .05);
  const hook = [[-.05, .01, 0], [-.045, .05, 0], [0, .075, 0], [.045, .05, 0], [.045, .01, 0], [0, -.05, 0], [0, -.13, 0]];
  const hanger = v.tube([...hook, [-.46, -.33, 0], [-.44, -.36, 0], [.44, -.36, 0], [.46, -.33, 0], [0, -.13, 0]], .015), bar = v.tube([...hook, [0, -.16, 0], [-.4, -.16, 0], [.4, -.16, 0]], .015), clip = v.tube([[0, -.15, .03], [0, -.27, .03]], .028);
  const goods = TV.hung.map(() => null); TV.hung.forEach((p, i) => { const s = shape(p); setTimeout(() => v.puff(`images/${p.photo}`, ...s).then(m => goods[i] = m).catch(() => {}), i * 60); });
  let pos = TV.rail.scrollLeft / TV.pitch(), spin = calm ? 0 : 5, mx = 0, my = 0, sx = 0, sy = 0;
  hero.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; }); hero.addEventListener("pointerleave", () => mx = my = 0);
  loop(canvas, (t, dt) => {
    const want = TV.rail.scrollLeft / TV.pitch(), was = pos; pos += (want - pos) * (calm ? 1 : 1 - Math.exp(-dt * 11)); spin *= Math.exp(-dt * 1.9); sx += (mx - sx) * Math.min(1, dt * 5); sy += (my - sy) * Math.min(1, dt * 5);
    const speed = (pos - was) / Math.max(dt, .001), wall = rgb(document.documentElement, "--wall"), dark = rgb(document.documentElement, "--on"), asp = canvas.clientWidth / canvas.clientHeight, far = R + Math.max(6.1, 3.5 / asp);
    v.begin([sx * .7, .4 - sy * .2, far], [0, -.15, R], .56, wall, FLOOR, calm ? 0 : t);
    const turn = -(pos + spin) / n * TAU, light = dark[0] > .5, metal = { tint: light ? [.86, .87, .9] : [.16, .16, .18], gloss: .9, flip: false };
    v.draw(ring, move(0, TOP, 0), metal); v.draw(pole, move(0, TOP, 0), { ...metal, fog: .3 }); for (let k = 0; k < 3; k++) v.draw(spoke, all(move(0, TOP, 0), ry(turn + k * TAU / 3)), { ...metal, fog: .3 }); v.draw(base, move(0, FLOOR + .05, 0), { ...metal, fog: .35, flip: false });
    TV.hung.forEach((p, i) => {
      const a = (i - pos - spin) / n * TAU, c = Math.cos(a), front = Math.max(0, c * 6 - 5), swing = TV.items[i].a, m = goods[i], fog = (1 - c) * .33;
      const M = all(move(Math.sin(a) * (R + front * .35), TOP, c * (R + front * .35)), rz(swing * .8), ry(Math.sin(a) * .85 + front * (sx * .75 + (calm ? .25 : Math.sin(t * .7) * .28)) - speed * .05), rx(front * sy * .18));
      const worn = p.hanger; v.draw(worn ? hanger : bar, M, { ...metal, fog }); if (!worn) for (const x of [-.32, .32]) v.draw(clip, mul(M, move(x, 0, 0)), { ...metal, fog });
      if (m) v.draw(m, mul(M, move(0, worn ? -.17 : -.23, 0)), { gloss: shape(p)[3], fog, flip: false, wave: calm || !["jacket", "hoodie"].includes(p.draw) ? 0 : .02 + Math.min(.05, Math.abs(speed) * .02), bend: -swing * .5 });
    });
  });
} catch (e) { document.querySelector(".hero").classList.remove("is3d"); document.querySelector(".hero .gl")?.remove(); console.info("Flat rail:", e.message); }

/* ---------- sneaker turntable: drag to spin ---------- */
try {
  const stage = document.querySelector("#stage"); if (stage && TV.kicks?.length) {
    const canvas = document.createElement("canvas"); canvas.className = "gl"; canvas.setAttribute("aria-hidden", "true"); const v = new View(canvas); stage.prepend(canvas); stage.classList.add("is3d");
    const hint = document.createElement("p"); hint.className = "spin"; hint.textContent = "Drag to spin"; stage.append(hint);
    canvas.addEventListener("gone", () => { stage.classList.remove("is3d"); canvas.remove(); hint.remove(); });
    const shoes = [], load = i => shoes[i] ||= { p: v.puff(`images/${TV.kicks[i].photo}`, { w: 2 }, .33, true).then(m => shoes[i].m = m).catch(() => {}) };
    const plate = v.disc(1.28, .07), edge = v.tube(Array.from({ length: 72 }, (_, i) => [Math.sin(i / 72 * TAU) * 1.28, 0, Math.cos(i / 72 * TAU) * 1.28]), .012, true);
    let at = TV.pair || 0, yaw = -.45, vel = 0, y = 0, vy = 0, squash = 0, hold = null, dragged = false, idle = 0;
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); TV.kicks.forEach((_, i) => setTimeout(() => load(i), i * 120)); } }, { rootMargin: "600px" }).observe(stage); 
    document.addEventListener("pair", e => { at = e.detail; load(at); yaw = -.45; vel = 0; idle = 0; if (!calm) { y = 1.7; vy = 0; vel = 5; } });
    stage.addEventListener("pointerdown", e => { hold = e.clientX; dragged = false; });
    addEventListener("pointermove", e => { if (hold === null) return; const d = e.clientX - hold; if (Math.abs(d) > 4 || dragged) { dragged = true; yaw += d * .011; vel = d * .5; hold = e.clientX; idle = 0; hint.classList.add("used"); } });
    for (const k of ["pointerup", "pointercancel"]) addEventListener(k, () => hold = null);
    stage.addEventListener("click", e => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
    loop(canvas, (t, dt) => {
      const wall = rgb(document.querySelector("#kicks"), "background-color"), asp = canvas.clientWidth / canvas.clientHeight, s = shoes[at]?.m; idle += dt;
      if (hold === null) { yaw += vel * dt; vel *= Math.exp(-dt * 2.4); if (!calm && idle > 1.2) yaw += (Math.round(yaw / Math.PI) * Math.PI + Math.sin(t * .6) * .62 - yaw) * Math.min(1, dt * 1.2); }
      for (let k = 0; k < 4; k++) { const q = dt / 4; vy -= 17 * q; y += vy * q; if (y < 0 && k < 3) break; } if (y < 0) { if (vy < -1) squash = Math.min(.22, -vy * .035); y = 0; vy = vy < -1.2 ? -vy * .34 : 0; } squash *= Math.exp(-dt * 9);
      v.begin([0, 1.05, Math.max(5, 9 / asp)], [0, .5, 0], .34, wall, 0, 0);
      const T = ry(yaw - .42 * Math.sin(2 * yaw)); /* linger on the two sides, pass quickly through the thin edge */ v.draw(plate, move(0, 0, 0), { tint: wall.map(c => c * .9 + .1), gloss: .35, flip: false }); v.draw(edge, move(0, 0, 0), { tint: [1, 1, 1], gloss: .9, flip: false });
      if (s) { const S = size(1); S[0] = S[10] = 1 + squash * .4; S[5] = 1 - squash; v.draw(s, all(move(0, y + .01, 0), S, T, move(0, s.h, 0)), { gloss: .4 }); }
    });
  }
} catch (e) { document.querySelector("#stage")?.classList.remove("is3d"); document.querySelector("#stage .gl")?.remove(); console.info("Flat sneaker:", e.message); }

/* ---------- depth for the photos ---------- */
if (!calm) {
  /* lookbook turns like pages as it slides past */
  const looks = document.querySelector("#looks"), fan = () => { const mid = looks.clientWidth / 2; for (const li of looks.children) { const k = Math.max(-1, Math.min(1, (li.offsetLeft - looks.scrollLeft + li.offsetWidth / 2 - mid) / Math.max(mid, li.offsetWidth * 1.6))); li.firstChild.style.transform = `perspective(1100px) rotateY(${-k * 30}deg) translateZ(${-Math.abs(k) * 70}px)`; } };
  looks.addEventListener("scroll", () => requestAnimationFrame(fan), { passive: true }); addEventListener("resize", fan); fan();
  /* cards and the outfit board lean towards the mouse */
  let leaning = null; const rest = () => { if (leaning) leaning.style.transform = ""; leaning = null; };
  document.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return; const el = e.target.closest?.(".card .pic, .board"); if (el !== leaning) rest(); if (!el) return; leaning = el;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, k = el.matches(".board") ? 9 : 14;
    el.style.transform = `perspective(900px) rotateX(${-y * k}deg) rotateY(${x * k}deg)`; el.style.setProperty("--px", x.toFixed(3)); el.style.setProperty("--py", y.toFixed(3));
  }, { passive: true });
}
}

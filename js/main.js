/* =========================================================
   New Year Around Us — shared script
   Each feature only runs if its element exists on the page.
   ========================================================= */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const COLORS = ["#d6b26e", "#f6f1e8", "#a8323a", "#24483b", "#f0cf86", "#c96a6f"];

  /* ---------- Header, mobile menu, scroll reveal (from the design kit) ---------- */
  const header = $(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", scrollY > 40);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
  }
  const navToggle = $(".nav-toggle"), navLinks = $(".nav-links");
  if (navToggle && navLinks) navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  // .reveal items slide up once 15% of them is on screen
  const watchReveal = root => {
    const els = $$(".reveal:not(.in)", root);
    if (!("IntersectionObserver" in window) || calm) { els.forEach(el => el.classList.add("in")); return; }
    els.forEach(el => revealIO.observe(el));
  };
  const revealIO = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } });
  }, { threshold: .15 }) : null;
  watchReveal(document);

  /* ---------- Falling snow (background) ---------- */
  const snow = $("#snow");
  if (snow && !calm) {
    const ctx = snow.getContext("2d");
    let w, h, flakes = [], run = true;
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      snow.width = w * dpr; snow.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size(); addEventListener("resize", size);
    const n = innerWidth < 600 ? 45 : 80;
    for (let i = 0; i < n; i++) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.6 + .8, s: Math.random() * .6 + .3, o: Math.random() * 6 });
    const tick = () => {
      if (!run) return;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,.8)";
      ctx.beginPath();
      for (const f of flakes) {
        f.y += f.s; f.o += .01; f.x += Math.sin(f.o) * .4;
        if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
        ctx.moveTo(f.x, f.y); ctx.arc(f.x, f.y, f.r, 0, 7);
      }
      ctx.fill();
      requestAnimationFrame(tick);
    };
    tick();
    document.addEventListener("visibilitychange", () => { run = !document.hidden; if (run) tick(); });
  }

  /* ---------- Countdown to the new year (loss aversion) ---------- */
  const countEls = $$("[data-count]");
  if (countEls.length) {
    const now0 = new Date();
    const target = new Date(now0.getFullYear() + 1, 0, 1, 0, 0, 0);
    $$("[data-next-year]").forEach(e => e.textContent = target.getFullYear());
    $$("[data-this-year]").forEach(e => e.textContent = target.getFullYear() - 1);
    const pad = n => String(n).padStart(2, "0");
    const upd = () => {
      let ms = Math.max(0, target - new Date());
      const v = { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 };
      countEls.forEach(e => e.textContent = e.dataset.count === "d" ? v.d : pad(v[e.dataset.count]));
    };
    upd(); setInterval(upd, 1000);
    // how much of the year is already gone
    const start = new Date(target.getFullYear() - 1, 0, 1);
    const gone = Math.round((new Date() - start) / (target - start) * 100);
    $$("[data-year-gone]").forEach(e => e.textContent = gone + "%");
    $$("[data-year-bar]").forEach(e => e.style.setProperty("--p", gone + "%"));
  }

  /* ---------- Christmas tree: a realistic fir drawn in SVG ---------- */
  const treeG = $("#tree"), lights = $("#lights");
  if (treeG && lights) {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const TOP = 34, BOT = 352, CX = 150;
    const half = y => 10 + (y - TOP) * .5 + Math.sin(y * .21) * 4;                 // silhouette half-width
    const greens = ["#072a1a", "#0c3d25", "#124d31", "#175d3b", "#1d6f47", "#268556"];
    const f = n => n.toFixed(1);
    // one drooping bough with needle tips along its lower edge
    const bough = (x0, y0, dir, len, droop, col) => {
      const tx = x0 + dir * len, ty = y0 + droop;
      const cx = x0 + dir * len * .55, cy = y0 - 3 + droop * .15;
      let d = `M${f(x0)} ${f(y0 - 5)}Q${f(cx)} ${f(cy - 4)} ${f(tx)} ${f(ty)}`;
      const n = Math.max(5, Math.round(len / 7));
      for (let i = n; i >= 0; i--) {
        const t = i / n, u = 1 - t;
        const px = u * u * x0 + 2 * u * t * cx + t * t * tx;
        const py = u * u * (y0 + 4) + 2 * u * t * (cy + 8) + t * t * ty;
        const sp = 5 + rnd() * 6 * (1 - t * .4);
        d += `L${f(px - dir * 2.5)} ${f(py + sp)}L${f(px - dir * 5)} ${f(py + 1)}`;
      }
      return `<path d="${d}Z" fill="${col}"/>`;
    };
    let out = "", needles = "", sprigs = "";
    // back layer: very dark, full silhouette so no gaps show
    for (let y = TOP + 4; y < BOT + 4; y += 7) {
      const h = half(y);
      for (const dir of [-1, 1]) out += bough(CX, y, dir, h * (.96 + rnd() * .12), 10 + h * .12, greens[0]);
    }
    // four layers of boughs, each a little shorter and lighter (light from the upper left)
    [[9, 1, .95], [10, 2, .82], [11, 3, .66], [13, 4, .48]].forEach(([step, g0, k]) => {
      for (let y = TOP + 6; y < BOT; y += step) {
        const h = half(y) * k;
        for (const dir of [-1, 1]) {
          for (let m = 0; m < 2; m++) {
            const len = h * (.7 + rnd() * .35), x0 = CX + dir * (rnd() * h * .3);
            const yy = y + m * step * .5 + rnd() * 3;
            let g = g0 + (dir < 0 ? 1 : 0) - (rnd() < .3 ? 1 : 0);
            g = Math.max(1, Math.min(5, g));
            out += bough(x0, yy, dir, len, 8 + len * .17, greens[g]);
            for (let i = 0; i < 3; i++) {
              const t = .35 + rnd() * .6, nx = x0 + dir * len * t, ny = yy + (8 + len * .17) * t * t + 3;
              needles += `M${f(nx)} ${f(ny)}l${f(dir * 4)} ${f(5 + rnd() * 3)}`;
            }
          }
        }
      }
    });
    // little needle sprigs all over for a full, bushy texture
    for (let i = 0; i < 320; i++) {
      const y = TOP + 14 + rnd() * (BOT - TOP - 10), h = half(y) * .95;
      const x = CX + (rnd() * 2 - 1) * h, dir = x < CX ? -1 : 1, s = 3 + rnd() * 4;
      for (let q = -2; q <= 2; q++) sprigs += `M${f(x)} ${f(y)}l${f(dir * s * (1 + q * .25))} ${f(s * (.6 + q * .35))}`;
    }
    out += `<path d="${sprigs}" stroke="#2a8c5a" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".55"/>`;
    // soft shading over the whole tree, then garland and ornaments
    const sil = [];
    for (let y = TOP; y <= BOT + 14; y += 14) sil.push([CX - half(y) - 4, y + 12]);
    const silR = sil.map(([x, y]) => [2 * CX - x, y]).reverse();
    const shadePath = "M" + [[CX, TOP - 4], ...sil, ...silR].map(([x, y]) => f(x) + " " + f(y)).join("L") + "Z";
    let garland = "", beads = "", orn = "", snowCaps = "";
    // gold tinsel swags
    [[90, 122], [150, 184], [212, 248], [276, 312]].forEach(([y1, y2]) => {
      const h1 = half(y1) * .9, h2 = half(y2) * .9;
      garland += `<path d="M${f(CX - h1)} ${y1}Q${CX} ${y2 + 14} ${f(CX + h2)} ${y2 - 6}"/>`;
    });
    // red bead chains swinging the other way
    [[118, 92], [180, 150], [244, 212], [310, 278], [340, 330]].forEach(([y1, y2]) => {
      const h1 = half(y1) * .88, h2 = half(y2) * .88;
      for (let t = 0; t <= 1; t += .035) {
        const u = 1 - t, x = u * u * (CX - h1) + 2 * u * t * CX + t * t * (CX + h2);
        const y = u * u * y1 + 2 * u * t * (Math.max(y1, y2) + 16) + t * t * y2;
        beads += `<circle cx="${f(x)}" cy="${f(y)}" r="1.9"/>`;
      }
    });
    // snow resting on branch tips
    for (let y = TOP + 30; y < BOT; y += 16) {
      const h = half(y);
      for (const dir of [-1, 1]) if (rnd() < .7) {
        const x = CX + dir * h * (.78 + rnd() * .15);
        snowCaps += `<ellipse cx="${f(x)}" cy="${f(y + 10 + h * .1)}" rx="${f(3.5 + rnd() * 3)}" ry="1.8" fill="#fff" opacity=".7"/>`;
      }
    }
    // ornaments: baubles, striped baubles, candy canes, stars and bows
    const ornCols = ["#c8102e", "#e3b448", "#fffaf1", "#a50f26", "#1d5fa8", "#e3b448", "#c8102e", "#b8c4cc"];
    const N = 40;
    for (let i = 0; i < N; i++) {
      const y = TOP + 34 + (BOT - TOP - 46) * (i / N) + rnd() * 8, h = half(y) * .8;
      const x = CX + (rnd() * 2 - 1) * h, r = 4.5 + (y - TOP) / 55, c = ornCols[i % ornCols.length];
      const kind = i % 5;
      if (kind === 2) {        // candy cane
        orn += `<g transform="translate(${f(x)} ${f(y)}) rotate(${Math.round(rnd() * 30 - 15)})"><path d="M2 12V-4a4 4 0 0 0-8 0" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><path d="M2 12V-4a4 4 0 0 0-8 0" fill="none" stroke="#c8102e" stroke-width="3.2" stroke-dasharray="2.5 3"/></g>`;
      } else if (kind === 4) { // little gold star
        orn += `<path transform="translate(${f(x)} ${f(y)}) scale(${f(r * .09)})" d="M0-10l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#f6d77c" stroke="#c99a2e" stroke-width="1"/>`;
      } else if (kind === 3 && i % 2) { // red bow
        orn += `<g transform="translate(${f(x)} ${f(y)})" fill="#c8102e"><path d="M0 0l-8-5v10zM0 0l8-5v10z"/><path d="M0 0l-4 9h3zM0 0l4 9h-3z"/><circle r="2.2" fill="#e3b448"/></g>`;
      } else {                 // bauble, sometimes striped
        orn += `<line x1="${f(x)}" y1="${f(y - r - 6)}" x2="${f(x)}" y2="${f(y - r)}" stroke="#e3b448" stroke-width="1"/><rect x="${f(x - 2)}" y="${f(y - r - 2.5)}" width="4" height="3" fill="#c99a2e"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}"/>` +
          (kind === 1 ? `<path d="M${f(x - r)} ${f(y)}q${f(r)} ${f(r * .5)} ${f(2 * r)} 0" stroke="${c === "#fffaf1" ? "#c8102e" : "#fffaf1"}" stroke-width="1.6" fill="none"/>` : "") +
          `<circle cx="${f(x - r * .35)}" cy="${f(y - r * .35)}" r="${f(r * .3)}" fill="#fff" opacity=".55"/>`;
      }
    }
    treeG.innerHTML = out +
      `<path d="${needles}" stroke="#86e0aa" stroke-width="1.2" stroke-linecap="round" fill="none" opacity=".5"/>` +
      snowCaps + `<g fill="none" stroke="#e3b448" stroke-width="2.8" stroke-linecap="round" opacity=".92">${garland}</g><g fill="#d4112f">${beads}</g>` + orn;

    // fairy lights spread over the branches
    const cols = ["#ff3b4f", "#ffd34d", "#ffffff", "#5ef08f", "#ff9a3c", "#7fd4ff"];
    const pts = [];
    for (let y = TOP + 26; y < BOT - 2; y += 13) {
      const h = half(y) * .86, n = Math.max(2, Math.round(h / 20));
      for (let i = 0; i < n; i++) pts.push([CX - h + (2 * h) * ((i + .5 + (rnd() - .5) * .5) / n), y + rnd() * 6]);
    }
    lights.innerHTML = pts.map(([x, y], i) => {
      const c = cols[i % cols.length], d = ((i * 0.37) % 1.2).toFixed(2);
      return `<g class="bulb" style="--c:${c};--d:-${d}s"><circle class="halo" cx="${f(x)}" cy="${f(y)}" r="7.5" fill="${c}" fill-opacity=".35"/><circle class="core" cx="${f(x)}" cy="${f(y)}" r="3"/></g>`;
    }).join("");
    const scene = $(".scene"), btn = $(".tree-btn");
    btn.addEventListener("click", () => {
      const on = scene.classList.toggle("lit");
      btn.setAttribute("aria-pressed", on);
      if (on) lightBurst(btn);                       // ışıklar yanınca etrafa ışık saçılır
    });

    // Sağ alt köşedeki küçük ağaç: aynı ağacın kopyası (id'ler değiştirilir)
    const corner = $("#corner-tree");
    if (corner) {
      const svg = btn.querySelector("svg").outerHTML
        .replace(/id="trunk"/g, 'id="trunk2"').replace(/url\(#trunk\)/g, "url(#trunk2)")
        .replace(/id="glow"/g, 'id="glow2"').replace(/url\(#glow\)/g, "url(#glow2)")
        .replace(/ id="(tree|lights)"/g, "");
      corner.insertAdjacentHTML("beforeend", svg);
      corner.addEventListener("click", () => {
        corner.classList.add("lit");                 // ışıklar yanar (açık kalır)
        corner.classList.remove("pop"); void corner.offsetWidth; corner.classList.add("pop");
        lightBurst(corner);                          // ışık saçılır
        rainSweets();                                // süsler yeniden düşer
      });
    }
  }

  /* ---------- Gifts: intro açılınca tek tek ağacın altına düşer ---------- */
  const sceneEl = $(".scene");
  if (sceneEl) setTimeout(() => sceneEl.classList.add("drop"), calm ? 0 : 900);

  /* ---------- Gifts: click to open a message ---------- */
  const gifts = $$(".gift"), note = $(".gift-note");
  if (gifts.length && note) {
    let timer;
    gifts.forEach(g => g.addEventListener("click", e => {
      e.stopPropagation();
      gifts.forEach(o => o !== g && o.classList.remove("open"));
      const open = g.classList.toggle("open");
      $("b", note).textContent = g.dataset.title;
      $("p", note).textContent = g.dataset.msg;
      note.classList.toggle("show", open);
      clearTimeout(timer);
      if (open) timer = setTimeout(() => { note.classList.remove("show"); g.classList.remove("open"); }, 6000);
    }));
  }

  /* ---------- Intro: süsler düşer, konfeti patlar; "Enter the site" ile kapanır ---------- */
  const intro = $("#intro");
  const ready = () => document.body.classList.add("ready");

  // Düşen süslerin çizimleri
  const SWEETS = {
    cane: '<svg viewBox="0 0 40 84" width="34"><path d="M28 80V26a10 10 0 0 0-20 0" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M28 80V26a10 10 0 0 0-20 0" fill="none" stroke="#c8102e" stroke-width="9" stroke-dasharray="6 7"/></svg>',
    ballR: '<svg viewBox="0 0 44 52" width="44"><rect x="17" y="0" width="10" height="9" rx="2" fill="#e3b448"/><circle cx="22" cy="30" r="20" fill="#c8102e"/><path d="M4 26q18 8 36 0" stroke="#e3b448" stroke-width="3" fill="none"/><circle cx="15" cy="22" r="5" fill="#fff" opacity=".5"/></svg>',
    ballG: '<svg viewBox="0 0 44 52" width="38"><rect x="17" y="0" width="10" height="9" rx="2" fill="#fff"/><circle cx="22" cy="30" r="20" fill="#e3b448"/><path d="M6 34q16-8 32 0" stroke="#c8102e" stroke-width="3" fill="none"/><circle cx="15" cy="22" r="5" fill="#fff" opacity=".55"/></svg>',
    ballV: '<svg viewBox="0 0 44 52" width="36"><rect x="17" y="0" width="10" height="9" rx="2" fill="#e3b448"/><circle cx="22" cy="30" r="20" fill="#1f9a5e"/><circle cx="22" cy="30" r="12" fill="none" stroke="#fffaf1" stroke-width="2" stroke-dasharray="3 4"/><circle cx="15" cy="22" r="5" fill="#fff" opacity=".45"/></svg>',
    mint: '<svg viewBox="0 0 70 40" width="58"><path d="M14 20 0 8v24zM56 20l14-12v24z" fill="#c8102e"/><circle cx="35" cy="20" r="18" fill="#fff"/><circle cx="35" cy="20" r="9" fill="none" stroke="#c8102e" stroke-width="18" stroke-dasharray="7 7"/></svg>',
    star: '<svg viewBox="0 0 50 48" width="40"><path d="M25 1l7 15 17 2-12 12 3 17-15-8-15 8 3-17L1 18l17-2z" fill="#f6d77c" stroke="#e3b448" stroke-width="2"/></svg>',
    flake: '<svg viewBox="0 0 40 40" width="30"><g stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M20 2v36M4 11l32 18M4 29l32-18"/><path d="M14 5l6 5 6-5M14 35l6-5 6 5"/></g></svg>',
    bell: '<svg viewBox="0 0 44 48" width="38"><path d="M22 4c-9 0-13 8-13 16v10l-5 7h36l-5-7V20c0-8-4-16-13-16z" fill="#e3b448"/><circle cx="22" cy="41" r="5" fill="#c8102e"/><path d="M14 4q8 6 16 0" stroke="#c8102e" stroke-width="4" fill="none"/></svg>'
  };
  function sweetsHTML() {
    const kinds = Object.keys(SWEETS), n = innerWidth < 600 ? 26 : 44;
    let html = "";
    for (let i = 0; i < n; i++) {
      const k = kinds[i % kinds.length];
      const x = (i / n) * 100 + (Math.random() * 4 - 2);
      const t = (2.2 + Math.random() * 1.1).toFixed(2), d = (Math.random() * 1.3).toFixed(2), r = Math.round(Math.random() * 540 - 270);
      const sc = (.75 + Math.random() * .6).toFixed(2);
      html += `<div class="sweet" style="left:${x}%;--t:${t}s;--d:${d}s;--r:${r}deg;scale:${sc}">${SWEETS[k]}</div>`;
    }
    return html;
  }
  // Sitede istenen anda süsleri yeniden yağdırır (köşe ağacı)
  function rainSweets() {
    if (calm) return;
    const box = document.createElement("div");
    box.className = "sweet-rain";
    box.innerHTML = sweetsHTML();
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 5200);
  }

  function playIntro() {
    document.documentElement.style.overflow = "hidden";
    if (!calm) {
      intro.insertAdjacentHTML("beforeend", sweetsHTML());
      setTimeout(() => confetti(), 2300);
    }
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      intro.classList.add("open");
      document.documentElement.style.overflow = "";
      setTimeout(ready, 350);
      setTimeout(() => intro.remove(), 1300);
    };
    $("#skip").addEventListener("click", () => { Music.stop(1.2); finish(); });   // intro sadece butona basınca kapanır

    // Müzik: intro'daki ilk tıklamada başlar; buton ile açılıp kapanır
    let userMuted = false;
    const mBtn = $("#music");
    mBtn.addEventListener("click", e => { e.stopPropagation(); userMuted = Music.on; Music.toggle(); });
    intro.addEventListener("pointerdown", e => {
      if (e.target.closest("#music, #skip")) return;
      if (!userMuted && !Music.on) Music.start();
    });
  }

  // Intro'yu başlat (süs çizimleri yukarıda tanımlandıktan sonra)
  if (intro) {
    // İç sayfalardan Home ile dönülünce (index.html#home) intro atlanır
    if (location.hash === "#home") { intro.remove(); ready(); }
    else playIntro();
    const again = $("#replay");
    if (again) again.addEventListener("click", e => { e.preventDefault(); location.href = "index.html"; });
  } else ready();


  /* ---------- Intro müziği: "We Wish You a Merry Christmas" (geleneksel şarkı) ----------
     Ses dosyası yok: melodi tarayıcıda müzik kutusu sesiyle çalınır (Web Audio).
     Tarayıcılar otomatik sesi engellediği için ilk tıklamada başlar. */
  const Music = (() => {
    const N = { C4: 261.63, D4: 293.66, E4: 329.63, "F#4": 369.99, G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, "F#5": 739.99, G5: 783.99, A5: 880.0, B5: 987.77, C6: 1046.5, D6: 1174.66 };
    // [nota, vuruş]  (3/4 ölçü, 1 = dörtlük)
    const SONG = [
      ["D5",1], ["G5",1],["G5",.5],["A5",.5],["G5",.5],["F#5",.5], ["E5",1],["E5",1],["E5",1],
      ["A5",1],["A5",.5],["B5",.5],["A5",.5],["G5",.5], ["F#5",1],["D5",1],["D5",1],
      ["B5",1],["B5",.5],["C6",.5],["B5",.5],["A5",.5], ["G5",1],["E5",1],["D5",.5],["D5",.5],
      ["E5",1],["A5",1],["F#5",1], ["G5",2], [null,1],
      // Good tidings we bring...
      ["D5",1], ["G5",1],["G5",1],["G5",1], ["F#5",2],["F#5",1], ["G5",1],["F#5",1],["E5",1], ["D5",2],["A5",1],
      ["B5",1],["A5",.5],["A5",.5],["G5",.5],["G5",.5], ["D6",1],["D5",1],["D5",.5],["D5",.5],
      ["E5",1],["A5",1],["F#5",1], ["G5",3], [null,2]
    ];
    const BASS = { G5: "G4", E5: "C4", A5: "A4", "F#5": "D4", B5: "G4", D5: "D4", C6: "C4" };
    const BEAT = 0.42;
    let ctx = null, master = null, on = false, timer = null, step = 0, nextT = 0;
    const tone = (f, t, dur, vol) => {
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = f;
      o2.type = "sine"; o2.frequency.value = f * 2;           // müzik kutusu parıltısı
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + .01);
      g.gain.exponentialRampToValueAtTime(.0008, t + dur);
      o.connect(g); o2.connect(g); g.connect(master);
      o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05);
    };
    const schedule = () => {
      while (nextT < ctx.currentTime + .6) {
        const [note, beats] = SONG[step];
        if (note && N[note]) {
          tone(N[note], nextT, Math.max(.5, beats * BEAT * 1.6), .16);
          if (beats >= 1 && BASS[note]) tone(N[BASS[note]] / 2, nextT, beats * BEAT * 1.4, .07);
        }
        nextT += beats * BEAT;
        step = (step + 1) % SONG.length;                       // şarkı başa döner
      }
    };
    const btn = () => $("#music");
    const label = () => { const b = btn(); if (b) { b.innerHTML = on ? "&#9834; Music: on" : "&#9834; Music: off"; b.setAttribute("aria-pressed", String(on)); } };
    return {
      start() {
        if (on) return;
        try {
          ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
          if (ctx.state === "suspended") ctx.resume();
          master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
          step = 0; nextT = ctx.currentTime + .08; on = true;
          schedule(); timer = setInterval(schedule, 150);
        } catch (e) { on = false; }
        label();
      },
      stop(fade = .25) {
        if (!on) return;
        on = false; clearInterval(timer);
        const m = master; try { m.gain.setTargetAtTime(0, ctx.currentTime, fade / 3); setTimeout(() => m.disconnect(), fade * 1000 + 200); } catch (e) {}
        label();
      },
      toggle() { on ? this.stop() : this.start(); },
      get on() { return on; }
    };
  })();

  /* ---------- Işık patlaması (ağaca tıklayınca) ---------- */
  function lightBurst(el) {
    if (calm) return;
    const b = el.getBoundingClientRect();
    const cx = b.left + b.width / 2, cy = b.top + b.height * .42, big = b.height > 200;
    const c = document.createElement("canvas");
    c.className = "burst"; document.body.appendChild(c);
    const ctx = c.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.scale(dpr, dpr);
    const warm = ["#fff6d6", "#ffd76e", "#f6c453", "#ffe9a8", "#ffb86b"];
    const sprite = {};
    const spr = col => sprite[col] || (sprite[col] = (() => {
      const s = document.createElement("canvas"); s.width = s.height = 48;
      const g = s.getContext("2d"), gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
      gr.addColorStop(0, "#fff"); gr.addColorStop(.2, col); gr.addColorStop(.5, col + "55"); gr.addColorStop(1, col + "00");
      g.fillStyle = gr; g.fillRect(0, 0, 48, 48); return s;
    })());
    const parts = [];
    const add = (x, y, n, sp) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (.3 + Math.random()) * sp;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .25, r: 1.4 + Math.random() * 2.4, c: warm[i % warm.length], life: 1, k: .55 + Math.random() * .5 }); } };
    add(cx, cy, big ? 220 : 120, big ? 560 : 380);
    if (big) setTimeout(() => add(cx, b.top + b.height * .08, 90, 420), 160);   // yıldızdan ikinci patlama
    let ring = 10, flash = 1, last = performance.now(), t0 = last;
    const frame = now => {
      const dt = Math.max(0, Math.min((now - last) / 1000, .05)); last = now;
      ctx.clearRect(0, 0, W, H);
      if (flash > 0) {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * .6);
        g.addColorStop(0, `rgba(255,230,160,${flash * .5})`); g.addColorStop(1, "rgba(255,230,160,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); flash -= dt * 1.6;
        ring += 900 * dt; ctx.strokeStyle = `rgba(255,215,110,${Math.max(0, flash) * .6})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, cy, ring, 0, 7); ctx.stroke();
      }
      ctx.globalCompositeOperation = "lighter";
      for (const p of parts) {
        if (p.life <= 0) continue;
        p.vy += 380 * dt; p.vx *= .985; p.vy *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.k * dt;
        const s = p.r * 6; ctx.globalAlpha = Math.max(0, p.life);
        ctx.drawImage(spr(p.c), p.x - s / 2, p.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      if (now - t0 < 2600) requestAnimationFrame(frame); else c.remove();
    };
    requestAnimationFrame(frame);
  }

  /* ---------- Confetti burst (canvas, stops by itself) ---------- */
  function confetti() {
    const c = document.createElement("canvas");
    c.id = "confetti"; document.body.appendChild(c);
    const ctx = c.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
    const W = innerWidth, H = innerHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.scale(dpr, dpr);
    const parts = [];
    const burst = (x, y, n) => {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 6 + Math.random() * 11;
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 6 + Math.random() * 7, h: 8 + Math.random() * 10,
          r: Math.random() * 6, vr: (Math.random() - .5) * .35, c: COLORS[i % COLORS.length], round: Math.random() < .25 });
      }
    };
    const small = W < 600;
    burst(W * .2, H * .75, small ? 60 : 110);
    burst(W * .8, H * .75, small ? 60 : 110);
    setTimeout(() => burst(W * .5, H * .62, small ? 70 : 130), 250);
    const t0 = performance.now();
    const frame = now => {
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.vy += .22; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 7); ctx.fill(); }
        else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 2);
        ctx.restore();
      }
      if (now - t0 < 4200) requestAnimationFrame(frame); else c.remove();
    };
    requestAnimationFrame(frame);
  }

  /* ---------- Gallery: framed artworks, filter chips, search, lightbox ---------- */
  const gal = $("#gallery");
  if (gal && window.PHOTOS) {
    const P = window.PHOTOS, CAT = window.CATEGORIES;
    const filters = $("#filters"), search = $("#search"), countLine = $("#count-line"), empty = $("#empty");
    const keys = ["all", ...Object.keys(CAT)];
    filters.innerHTML = keys.map(k => {
      const n = k === "all" ? P.length : P.filter(p => p.cat === k).length;
      return `<button type="button" class="chip" data-f="${k}" aria-pressed="false">${k === "all" ? "All" : esc(CAT[k])}<sup>${n}</sup></button>`;
    }).join("");
    gal.innerHTML = P.map((p, i) => `
      <figure class="artwork reveal" data-i="${i}" style="transition-delay:${(i % 3) * .15}s">
        <div class="frame"><button type="button" aria-label="Open photo: ${esc(p.title)}"><img src="${esc(p.src)}" alt="${esc(p.title)}" width="900" height="1600" loading="lazy" decoding="async"></button></div>
        <figcaption>
          <span class="no">No. ${String(i + 1).padStart(2, "0")} · ${esc(CAT[p.cat] || p.cat)}</span>
          <span class="name">${esc(p.title)}</span>
          <span class="feel">${esc(p.feel || "")}</span>
          <span class="meta">December 2026</span>
        </figcaption>
      </figure>`).join("");
    watchReveal(gal);

    let current = "all";
    try { current = sessionStorage.getItem("nyau-filter") || "all"; } catch {}
    if (location.hash && keys.includes(location.hash.slice(1))) current = location.hash.slice(1);
    if (!keys.includes(current)) current = "all";
    const visible = () => $$("figure:not([hidden])", gal);
    const apply = () => {
      const q = (search.value || "").trim().toLowerCase();
      let n = 0;
      $$("figure", gal).forEach(f => {
        const p = P[f.dataset.i];
        const hay = `${p.title} ${CAT[p.cat] || ""} ${p.feel || ""}`.toLowerCase();
        const show = (current === "all" || p.cat === current) && (!q || hay.includes(q));
        f.hidden = !show; if (show) { n++; f.classList.add("in"); }
      });
      $$("button", filters).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.f === current)));
      countLine.textContent = `Showing ${n} of ${P.length}`;
      empty.hidden = n > 0;
      try { sessionStorage.setItem("nyau-filter", current); } catch {}
    };
    filters.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      current = b.dataset.f; apply();
      history.replaceState(null, "", current === "all" ? location.pathname : "#" + current);
    });
    search.addEventListener("input", apply);
    if (current !== "all") apply(); else { countLine.textContent = `Showing ${P.length} of ${P.length}`; $$("button", filters)[0].setAttribute("aria-pressed", "true"); }

    const lb = $("#lightbox"), lbImg = $("img", lb), lbCap = $("#lb-cap"), lbTag = $("#lb-tag");
    let idx = 0, last;
    const show = i => {
      const list = visible(); if (!list.length) return;
      idx = (i + list.length) % list.length;
      const k = +list[idx].dataset.i, p = P[k];
      lbImg.src = p.src; lbImg.alt = p.title; lbCap.textContent = p.title;
      lbTag.textContent = `No. ${String(k + 1).padStart(2, "0")} · ${p.feel || ""} · ${idx + 1} / ${list.length}`;
    };
    const open = i => { last = document.activeElement; show(i); lb.classList.add("open"); $(".lb-close", lb).focus(); document.documentElement.style.overflow = "hidden"; };
    const close = () => { lb.classList.remove("open"); document.documentElement.style.overflow = ""; last && last.focus(); };
    gal.addEventListener("click", e => {
      const f = e.target.closest(".frame"); if (!f) return;
      open(visible().indexOf(f.closest("figure")));
    });
    $(".lb-prev", lb).addEventListener("click", () => show(idx - 1));
    $(".lb-next", lb).addEventListener("click", () => show(idx + 1));
    $(".lb-close", lb).addEventListener("click", close);
    lb.addEventListener("click", e => { if (e.target === lb) close(); });
    document.addEventListener("keydown", e => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  /* ---------- Wishes wall (saved in this browser) ---------- */
  const form = $("#wish-form");
  if (form) {
    const wall = $("#wall");
    const samples = [
      { name: "Elif", text: "More dinners with my grandparents.", c: "#a8323a", sample: true },
      { name: "Mert", text: "Be brave enough to say sorry first.", c: "#d6b26e", sample: true },
      { name: "Zeynep", text: "A year with less screen, more sky.", c: "#24483b", sample: true }
    ];
    let wishes = store.get("nyau-wishes", []);
    const draw = () => {
      const all = [...wishes.slice().reverse(), ...samples];
      wall.innerHTML = all.map((w, i) => `
        <article class="card wish reveal in" style="--c:${esc(w.c)}">
          <span class="script">${esc(w.text)}</span>
          <small>${esc(w.name || "Anonymous")}${w.sample ? " · example" : ""}</small>
          ${w.sample ? "" : `<button type="button" data-id="${esc(w.id)}" aria-label="Delete this wish">✕</button>`}
        </article>`).join("");
      $("#wish-total").textContent = all.length;
    };
    form.addEventListener("submit", e => {
      e.preventDefault();
      const text = $("#wish-text").value.trim();
      if (!text) { $("#wish-text").focus(); return; }
      wishes.push({ id: Date.now().toString(36), name: $("#wish-name").value.trim().slice(0, 40), text: text.slice(0, 160), c: (form.querySelector("input[name=color]:checked") || {}).value || "#d6b26e" });
      store.set("nyau-wishes", wishes);
      form.reset(); draw();
      if (!calm) confetti();
      wall.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    });
    wall.addEventListener("click", e => {
      const b = e.target.closest("button[data-id]"); if (!b) return;
      wishes = wishes.filter(w => w.id !== b.dataset.id); store.set("nyau-wishes", wishes); draw();
    });
    draw();
  }

  /* footer year */
  $$("[data-year]").forEach(e => e.textContent = new Date().getFullYear());
}

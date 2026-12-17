(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s));
  const copy = $(".copy"),
    status = $(".result");
  if (navigator.clipboard) {
    copy.hidden = false;
    let timer;
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText($(".reach a").textContent.trim());
        status.textContent = "Email copied.";
      } catch {
        status.textContent = "Select the address to copy it.";
      }
      clearTimeout(timer);
      timer = setTimeout(() => (status.textContent = ""), 4000);
    });
  }
  const box = document.querySelector(".aperture"),
    film = box.querySelector("img"),
    canvas = box.querySelector("canvas"),
    ctx = canvas.getContext("2d", { alpha: false });
  const control = document.querySelector(".motion"),
    pref = matchMedia("(prefers-reduced-motion: reduce)");
  if (!ctx || !window.ResizeObserver || !window.IntersectionObserver) return;
  let playing = !pref.matches,
    choice = null,
    visible = false,
    loaded = false,
    t = 0,
    raf = 0,
    then = 0,
    w = 0,
    h = 0,
    phone = false,
    travel = 0,
    pulse = 0;
  let hand = 0.74,
    goal = hand,
    force = 0,
    pressure = 0,
    y = 0.5,
    vy = 0.5;
  const clamp = (x, high = 1) => Math.max(0, Math.min(x, high));
  // Keep CSS and canvas crops in sync in windowed modes and after rotation.
  const gates = [];
  const portrait = matchMedia("(max-aspect-ratio:1/1) and (max-width:1049px)");
  function resize() {
    const r = box.getBoundingClientRect();
    if (!r.width || !r.height) return;
    // Cap the cost of the animated surface on large and high-density displays.
    const dpr = Math.min(devicePixelRatio, 2, 2240 / r.width, Math.sqrt(2700000 / (r.width * r.height)));
    w = Math.round(r.width * dpr);
    h = Math.round(r.height * dpr);
    phone = portrait.matches;
    canvas.width = w;
    canvas.height = h;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "medium";
    gates.length = 0;
    const scale = phone ? 2.16 : 1.1,
      offset = phone ? 0.66 : 0.5;
    // One vertical flute per source cell. Snap shared X edges once, never
    // the moving Y coordinate; adjacent draws must tile exactly.
    const count = 46,
      cell = film.naturalWidth / count,
      position = (i) => (i / count - offset) * scale + 0.5,
      edge = (i) => Math.round(position(i) * w);
    for (let i = 0; i < count; i++) {
      const left = edge(i),
        right = edge(i + 1);
      if (right <= 0 || left >= w || right === left) continue;
      gates.push({ left, width: right - left, u: position(i + 0.5), sx: i * cell, cell });
    }
    if (loaded) paint();
  }
  // The static plate stays behind the moving light, even after a GPU reset.
  function fallback() {
    loaded = false;
    canvas.classList.remove("lit");
    control.hidden = true;
  }
  function paint() {
    try {
      refract();
    } catch {
      fallback();
    }
  }
  function refract() {
    if (!w || !h || !loaded) return;
    const height = film.naturalHeight / 1.44,
      top = phone ? -0.4 : -0.22;
    for (const { u, left, width, sx, cell } of gates) {
      const d = u - hand,
        near = Math.exp(-d * d * 18);
      const shimmer =
        0.056 * Math.sin(u * 6 + t * 0.72) +
        0.029 * Math.sin(-u * 14 + t * 0.33) +
        0.046 * Math.sin(2.05 + u * 3 + t * 0.6);
      const shift =
        shimmer +
        (0.09 * (vy - 0.5) * 2 + 0.045 * Math.cos(13 * d)) * near * pressure +
        0.09 * Math.sin(d * 7 + travel * 3) * travel +
        0.035 * Math.sin(1.8 + 22 * d - pulse * 7) * pulse;
      // Pan a fractional source window. Matching the destination exactly
      // to the canvas avoids antialiased bottom rows at the crop limit.
      const sy = Math.min(film.naturalHeight - height, Math.max(0, -(top + shift) * height));
      ctx.drawImage(film, sx, sy, cell, height, left, 0, width, h);
    }
    canvas.classList.add("lit");
  }
  function wake() {
    if (!raf && playing && visible && loaded && !document.hidden) raf = requestAnimationFrame(draw);
  }
  function draw(now) {
    raf = 0;
    if (!playing || document.hidden || !visible) return;
    if (now - then < 30) return wake();
    const dt = clamp((now - then) / 1000, 0.055),
      k = 1 - Math.exp(-dt * 6);
    then = now;
    t += dt;
    hand += (goal - hand) * k;
    vy += (y - vy) * k;
    pressure += (force - pressure) * k;
    pulse = Math.max(0, pulse - dt * 0.8);
    travel = clamp(-box.getBoundingClientRect().top / box.offsetHeight);
    paint();
    wake();
  }
  function follow(e) {
    if (!playing) return;
    const b = box.getBoundingClientRect();
    goal = clamp((e.clientX - b.left) / b.width);
    y = clamp((e.clientY - b.top) / b.height);
    force = 1;
  }
  box.parentElement.addEventListener("pointermove", follow, { passive: true });
  box.parentElement.addEventListener(
    "pointerdown",
    (e) => {
      follow(e);
      pulse = 1;
    },
    { passive: true },
  );
  for (const name of ["pointerleave", "pointercancel", "pointerup"])
    box.parentElement.addEventListener(name, () => (force = 0), { passive: true });
  // Settle the raised mark once. The SVG already holds the final form without scripting.
  const seal = $(".seal");
  let layers = [];
  if (seal.animate && "IntersectionObserver" in window) {
    const stamp = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        stamp.disconnect();
        if (!playing) return;
        layers = all(".seal use").map((node) => {
          const amount = node.x.baseVal.value;
          return node.animate(
            [{ transform: `translate(${-amount}px, ${amount}px)` }, { transform: "translate(0px,0px)" }],
            { duration: 900, easing: "cubic-bezier(.18,.7,.23,1)" },
          );
        });
      },
      { threshold: 0.2 },
    );
    stamp.observe(seal);
  }
  // Decorative: all illustrations and the entire list render in full without JS.
  if ("IntersectionObserver" in window && matchMedia("(prefers-reduced-motion:no-preference)").matches) {
    const enter = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) {
            if (playing) target.classList.add("play");
            enter.unobserve(target);
          }
        }
      },
      { threshold: 0.55 },
    );
    document.querySelectorAll(".index-figure").forEach((glyph) => {
      enter.observe(glyph);
      glyph.addEventListener("animationend", () => {
        if (!glyph.getAnimations({ subtree: true }).length) glyph.classList.remove("play");
      });
      glyph.closest("article").addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") if (playing) glyph.classList.add("play");
      });
    });
  }

  function apply() {
    if (!playing) layers.forEach((a) => a.finish());
    document.body.classList.toggle("paused", !playing);
    control.setAttribute("aria-label", playing ? "Pause motion" : "Play motion");
    control.title = control.getAttribute("aria-label");
    wake();
  }
  control.addEventListener("click", () => {
    choice = playing = !playing;
    apply();
  });
  pref.addEventListener?.("change", () => {
    playing = !pref.matches && choice !== false;
    apply();
  });
  portrait.addEventListener?.("change", resize);
  new ResizeObserver(resize).observe(box);
  new IntersectionObserver(([state]) => {
    visible = state.isIntersecting;
    wake();
  }).observe(box);
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("pageshow", wake);
  function start() {
    if (!film.naturalWidth) {
      film.hidden = true;
      fallback();
      return;
    }
    loaded = true;
    resize();
    apply();
    control.hidden = !loaded;
  }
  canvas.addEventListener("contextlost", fallback);
  canvas.addEventListener("contextrestored", start);
  if (film.complete) start();
  else {
    film.addEventListener("load", start, { once: true });
    film.addEventListener(
      "error",
      () => {
        film.hidden = true;
      },
      { once: true },
    );
  }
})();

// Ripple. The resting image is sampled from the actual TS outline. Each gesture
// adds a traveling wave to the brightness tensor; no images or events leave the page.
(() => {
  "use strict";
  const surface = document.querySelector(".tp-water");
  const canvas = surface.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx || !window.Path2D || !window.ResizeObserver) return;
  const hint = document.querySelector("#tp-help");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduce.matches || document.body.classList.contains("paused");
  const outline = new Path2D(document.querySelector(".tp-art > path").getAttribute("d"));
  const n = 54,
    total = n * n;
  const image = new Float32Array(total),
    light = new Float32Array(total);
  const dots = [];
  // The logo occupies the inner 42 rows and columns. Integrate the edge of each dot.
  for (let row = 0; row < n; row++)
    for (let col = 0; col < n; col++) {
      const x = col + 0.5,
        y = row + 0.5,
        k = row * n + col;
      let coverage = 0;
      for (const dx of [-0.33, 0, 0.33])
        for (const dy of [-0.33, 0, 0.33]) {
          if (ctx.isPointInPath(outline, ((x + dx - 6) * 16) / 42, ((y + dy - 6) * 16) / 42))
            coverage += 1 / 9;
        }
      const sheen = Math.exp(-Math.pow((x * 0.58 + y - 37) / 11, 2));
      const edge = Math.min(1, x / 5, y / 5, (n - x) / 5, (n - y) / 5);
      image[k] = (0.065 + 0.05 * sheen) * edge + coverage * (0.41 + 0.43 * sheen + (0.09 * x) / n);
      dots.push({ x, y, k });
    }
  // A short palette keeps the draw calls independent of the number of points.
  const stops = [
    [26, 66, 155],
    [34, 97, 250],
    [47, 135, 255],
    [121, 199, 255],
    [235, 251, 255],
    [255, 255, 255],
  ];
  const ramp = Array.from({ length: 48 }, (_, i) => {
    const value = i / 47,
      t = value * (stops.length - 1),
      lo = Math.min(stops.length - 2, Math.floor(t));
    const rgb = stops[lo].map((c, j) => Math.round(c + (stops[lo + 1][j] - c) * (t - lo)));
    return {
      color: `rgba(${rgb.join(",")},${Math.min(1, value * 4.6)})`,
      radius: 0.088 + 0.365 * Math.sqrt(value),
      points: [],
    };
  });
  let waves = [],
    raf = 0,
    unit = 1,
    pointer = null,
    last = null,
    key = 0;
  function draw(now) {
    const stationary = still();
    if (!stationary) waves = waves.filter((w) => now - w.start < 1650);
    light.set(image);
    for (const wave of waves) {
      const age = stationary ? 0.24 : Math.max(0, (now - wave.start) / 1000);
      const radius = 1.1 + age * 43,
        decay = wave.strength * Math.pow(Math.max(0, 1 - age / 1.65), 1.6);
      const low = Math.max(0, Math.floor(wave.y - radius - 8)),
        high = Math.min(n, Math.ceil(wave.y + radius + 8));
      for (let i = low * n; i < high * n; i++) {
        const { x, y } = dots[i];
        const dx = x - wave.x,
          dy = y - wave.y,
          d = Math.sqrt(dx * dx + dy * dy) - radius;
        if (d > 8 || d < -23) continue;
        const crest = Math.exp((-d * d) / 7),
          trough = Math.exp(-((d + 4) ** 2) / 8),
          echo = Math.exp(-((d + 8) ** 2) / 7);
        light[i] += decay * (1.16 * crest - 0.68 * trough + 0.58 * echo);
      }
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const dot of dots) {
      const bin = Math.min(47, Math.round(light[dot.k] * 47));
      if (bin > 0) ramp[bin].points.push(dot);
    }
    for (const layer of ramp) {
      if (!layer.points.length) continue;
      ctx.fillStyle = layer.color;
      ctx.beginPath();
      const r = layer.radius * unit;
      for (const dot of layer.points) {
        const x = dot.x * unit,
          y = dot.y * unit;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, 2 * Math.PI);
      }
      ctx.fill();
      layer.points.length = 0;
    }
    if (!stationary && waves.length && !raf)
      raf = requestAnimationFrame((t) => {
        raf = 0;
        draw(t);
      });
  }
  function size() {
    const side = Math.min(
      1800,
      Math.ceil(surface.parentElement.getBoundingClientRect().width * devicePixelRatio),
    );
    if (!side) return;
    if (canvas.width !== side || canvas.height !== side) canvas.width = canvas.height = side;
    unit = side / n;
    draw(performance.now());
  }
  function settle() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    waves = [];
    pointer = last = null;
    draw(performance.now());
  }
  function drop(x, y, strength = 1) {
    const start = performance.now();
    if (still()) waves = [];
    waves.push({ x, y, start, strength });
    if (waves.length > 7) waves.shift();
    if (!raf) draw(start);
  }
  function point(e, first) {
    const box = surface.getBoundingClientRect();
    const x = ((e.clientX - box.left) * n) / box.width,
      y = ((e.clientY - box.top) * n) / box.height;
    if (x < 0 || y < 0 || x > n || y > n) return;
    if (!first && last && Math.hypot(x - last.x, y - last.y) < 3.2) return;
    last = { x, y };
    drop(x, y, first ? 1 : 0.72);
  }
  surface.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = e.pointerId;
    surface.setPointerCapture(pointer);
    point(e, true);
  });
  surface.addEventListener("pointermove", (e) => {
    if (e.pointerId === pointer) point(e, false);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    surface.addEventListener(type, (e) => {
      if (e.pointerId === pointer) pointer = last = null;
    });
  // A single quiet demonstration when the field first enters view. Never loop,
  // and never compete with someone's first gesture or their motion preference.
  if (window.IntersectionObserver) {
    const reveal = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.55) return;
        reveal.disconnect();
        if (!still() && !waves.length && !document.hidden) drop(18, 16, 0.78);
      },
      { threshold: 0.55 },
    );
    reveal.observe(surface.parentElement);
  }
  hint.addEventListener("click", (e) => {
    e.preventDefault();
    surface.click();
  });
  // Native button activation also handles keyboard and assistive technology.
  surface.addEventListener("click", (e) => {
    if (!e.detail || !window.PointerEvent) {
      const locations = [
        [27, 27],
        [16, 12],
        [38, 40],
        [12, 28],
        [42, 19],
      ];
      drop(...locations[key++ % locations.length]);
    }
  });
  new ResizeObserver(size).observe(surface.parentElement);
  new MutationObserver(settle).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  reduce.addEventListener?.("change", settle);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) settle();
  });
  canvas.addEventListener("contextlost", () => {
    surface.hidden = hint.hidden = true;
  });
  canvas.addEventListener("contextrestored", () => {
    size();
    surface.hidden = hint.hidden = false;
  });
  size();
  surface.hidden = hint.hidden = false;
})();

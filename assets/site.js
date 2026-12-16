"use strict";

const $ = (s) => document.querySelector(s),
  menu = $(".menu"),
  nav = $("nav");
function toggle(open) {
  nav.classList.toggle("show", open);
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "×" : "☰";
}
menu.onclick = () => toggle(!nav.classList.contains("show"));
nav.onclick = () => toggle(false);
document.onkeydown = (e) => {
  if (e.key === "Escape" && nav.classList.contains("show")) {
    toggle(false);
    menu.focus();
  }
};

const cases = [...document.querySelectorAll(".case")],
  tabs = [...document.querySelectorAll(".tabs button")],
  select = $("select");
let active = 0;
function show(index) {
  active = index;
  cases.forEach((article, i) => {
    article.hidden = i !== index;
    tabs[i].setAttribute("aria-pressed", i === index);
  });
}
tabs.forEach(
  (b, i) =>
    (b.onclick = () => {
      show(i);
      changed = t;
      wake();
    }),
);
show(0);
document.querySelectorAll(".similar").forEach(
  (link, i) =>
    (link.onclick = () => {
      select.selectedIndex = i + 1;
    }),
);
const address = "luke@tensors.co",
  copy = $(".copy-address");
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(address);
    copy.textContent = "Copied";
  } catch {
    copy.textContent = "Select the address to copy";
  }
  setTimeout(() => {
    copy.textContent = "Copy email";
  }, 3000);
};
const message = $("textarea");
message.oninput = () => message.setCustomValidity("");
$("form").onsubmit = (e) => {
  e.preventDefault();
  const body = message.value.trim();
  if (!body) {
    message.setCustomValidity("Describe a task to continue.");
    message.reportValidity();
    return;
  }
  location.href =
    "mailto:" +
    address +
    "?subject=" +
    encodeURIComponent("Tensors project: " + select.value) +
    "&body=" +
    encodeURIComponent("Area of work: " + select.value + "\n\n" + body);
  $("small").textContent =
    "If your email app didn’t open, email " + address + " directly. Nothing was sent by this page.";
};
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target) && !nav.contains(e.target)) toggle(false);
});
document.body.classList.remove("static");
// The copper curves spread into five layers of hills as the reader scrolls.
const cv = $("canvas"),
  g = cv.getContext("2d"),
  frame = $(".hero"),
  art = $(".art"),
  button = $("#motion"),
  dawn = $(".dawn"),
  strip = $(".strip"),
  stage = $(".stage"),
  head = $("header"),
  label = $(".control span"),
  reduce = matchMedia("(prefers-reduced-motion: reduce)"),
  { sin, cos, PI } = Math;
const clamp = (x) => Math.max(0, Math.min(1, x)),
  ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
  mix = (a, b, f) => a + (b - a) * f;
const N = 125,
  M = innerWidth < 801 ? 160 : 240,
  lines = Array.from({ length: N }, (_, j) =>
    Array.from({ length: M + 1 }, (_, i) => {
      const u = (i / M) * 2 * PI,
        v = (j / N) * 2 * PI,
        a = v + 3 * u,
        r = 0.68 + 0.16 * cos(a),
        R = 2 + cos(3 * u) + r * cos(a);
      return [R * cos(2 * u), R * sin(2 * u), sin(3 * u) + r * sin(a)];
    }),
  );
let W,
  H,
  X,
  Y,
  S,
  scale,
  t = 0,
  last = 0,
  px = 0,
  py = 0,
  dx = 0,
  dy = 0,
  paused = reduce.matches,
  flat,
  raf;
function measure() {
  stage.style.transform = "none";
  flat = reduce.matches || innerHeight < (innerWidth <= 800 ? 750 : 630);
  document.body.classList.toggle("flat", flat);
  if (
    !flat &&
    ($(".copy").offsetHeight > stage.clientHeight - 12 || (innerWidth <= 800 && art.offsetHeight < 200))
  ) {
    flat = true;
    document.body.classList.add("flat");
  }
  const b = frame.getBoundingClientRect(),
    r = art.getBoundingClientRect();
  W = b.width;
  H = b.height;
  scale = Math.min(devicePixelRatio, 2, 2000 / W);
  cv.width = W * scale;
  cv.height = H * scale;
  X = r.left - b.left + r.width / 2;
  Y = r.top - b.top + r.height / 2;
  S = Math.min(r.width, r.height, H * 0.81) / 8.45;
  draw();
}
function draw() {
  const p = flat ? 0 : clamp(scrollY / ($(".journey").offsetHeight - H)),
    f = ease((p - 0.08) / 0.82),
    light = ease((p - 0.53) / 0.29),
    end = ease((p - 0.58) / 0.34);
  for (const el of [stage, head]) {
    el.style.opacity = 1 - ease(p / 0.32);
    el.inert = p > 0.32;
  }
  stage.style.transform = `translateY(${-55 * ease(p / 0.32)}px)`;
  dawn.style.opacity = end;
  dawn.style.transform = `translateY(${(1 - end) * 36}px)`;
  dawn.inert = end < 0.5;
  dawn.style.pointerEvents = end > 0.5 ? "auto" : "none";
  const caption = flat ? "Motion" : p > 0.55 ? "02  /  Explore below" : "01  /  Scroll to unfold";
  if (label.textContent !== caption) label.textContent = caption;
  strip.style.color = p > 0.7 ? "white" : "";
  g.setTransform(scale, 0, 0, scale, 0, 0);
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  g.fillStyle = `rgb(${16 + 234 * light},${17 + 229 * light},${17 + 215 * light})`;
  g.fillRect(0, 0, W, H);
  if (light > 0 && light < 1) {
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#2a1b16");
    sky.addColorStop(0.62, "#d4652d");
    sky.addColorStop(1, "#3b1b0d");
    g.globalAlpha = 4 * light * (1 - light);
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
  }
  const glow = g.createRadialGradient(X, Y, 0, X, Y, 4.7 * S);
  glow.addColorStop(0, `rgba(158,58,14,${0.27 * (1 - f)})`);
  glow.addColorStop(1, "#9e3a0e00");
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);
  if (light) {
    g.globalAlpha = light;
    g.fillStyle = "#ffab50";
    g.beginPath();
    g.arc(
      0.785 * W,
      mix(0.74, 0.553 + 0.061 * sin(4.644 + t * 0.19) + 0.023 * cos(9.288 + t * 0.24), end) * H,
      Math.min(W * 0.084, H * 0.078),
      0,
      7,
    );
    g.fill();
  }
  const a = 0.54 + 0.52 * sin(t * 0.69) + py * 0.45,
    b = 0.45 + 0.42 * sin(t * 0.45) + px * 0.6 + f * 1.4,
    c = cos(a),
    s = sin(a),
    C = cos(b),
    D = sin(b);
  const hills = ["#b8c48e", "#90a972", "#618352", "#365e42", "#163c30"];
  for (let j = 0; j < N; j++) {
    const layer = Math.floor(j / 25),
      v = (j % 25) / 25,
      q = j / N,
      h = ease((p - 0.025 - 0.19 * q) / 0.68),
      pulse = (q + t * 0.19) % 1;
    const path = new Path2D();
    let sx, sy;
    for (let i = 0; i <= M; i++) {
      const [x, y, z] = lines[j][i],
        yy = y * c - z * s,
        zz = y * s + z * c,
        k = S * (1 + zz * 0.05),
        u = i / M;
      const ridge =
        h === 0
          ? 0
          : 0.593 +
            0.092 * layer +
            0.061 * sin(6 * u + layer * 2.4 + t * 0.19) +
            0.023 * cos(12 * u - 2 * layer + t * 0.24) -
            0.04 * Math.exp(-((u - 0.78) ** 2) * 48) * (1 - layer / 4) +
            v * (0.143 + 0.045 * sin(6 * u + layer));
      const xx = mix(X + (x * C - yy * D) * k, (u * 1.04 - 0.02) * W, h),
        y2 = mix(Y + (x * D + yy * C) * k, H * ridge, h);
      path.lineTo(xx, y2);
      if (i === Math.floor(M * ((t * 0.14 + q) % 1))) {
        sx = xx;
        sy = y2;
      }
    }
    if (v === 0 && p > 0.6) {
      const fill = new Path2D(path);
      fill.lineTo(W, H);
      fill.lineTo(0, H);
      fill.closePath();
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = ease((p - 0.6) / 0.31);
      g.fillStyle = hills[layer];
      g.fill(fill);
    }
    g.globalCompositeOperation = light < 0.36 ? "lighter" : "source-over";
    g.lineWidth = Math.max(0.56, S * 0.009) + 0.65 * sin(PI * f);
    g.globalAlpha =
      (0.36 + 0.17 * sin(q * 6.28 + t) + 0.36 * Math.exp(-(((pulse - 0.5) * 14) ** 2))) *
      (1 - 0.7 * light);
    g.strokeStyle = light > 0.56 ? "#fff5bf" : `rgb(255,${100 + 54 * cos(q * 6.28 + t)},33)`;
    g.stroke(path);
    if (j % 6 === 0 && h < 1) {
      g.globalAlpha = 0.94 * (1 - h);
      g.fillStyle = "#ffd89d";
      g.beginPath();
      g.arc(sx, sy, 1.5, 0, 7);
      g.fill();
    }
  }
}
function tick(now) {
  raf = 0;
  if (document.hidden) return;
  if (!paused && now - last < 31) {
    wake();
    return;
  }
  if (!paused) {
    t += Math.min(0.05, (now - last) / 1000);
    px += (dx - px) * 0.07;
    py += (dy - py) * 0.07;
  }
  last = now;
  if (scrollY < $(".journey").offsetHeight) draw();
  score();
  if (!paused) wake();
}
function wake() {
  if (!raf) raf = requestAnimationFrame(tick);
}
function control() {
  document.body.classList.toggle("quiet", paused);
  button.textContent = paused ? "▷" : "Ⅱ";
  button.setAttribute("aria-label", paused ? "Play motion" : "Pause motion");
  wake();
}
button.onclick = () => {
  paused = !paused;
  control();
};
addEventListener("pointermove", (e) => {
  dx = e.clientX / innerWidth - 0.5;
  dy = e.clientY / innerHeight - 0.5;
});
addEventListener("scroll", wake, { passive: true });
document.addEventListener("visibilitychange", wake);
reduce.onchange = () => {
  paused = reduce.matches;
  measure();
  control();
};
// One clock, drawing only the chapters in view.
let changed = -10,
  answered = -10,
  answer = 0;
const remote = $("#remote"),
  instruments = [...document.querySelectorAll(".paper canvas,.sea,.seal")];
remote.onclick = () => button.click();
document.querySelectorAll("details").forEach((item, i) =>
  item.addEventListener("toggle", () => {
    answer = i;
    answered = t;
    wake();
  }),
);
function signal(c, w, h) {
  const open = paused ? 1 : ease((t - changed) / 0.7);
  for (let j = 0; j < 38; j++) {
    const q = j / 37;
    c.beginPath();
    for (let i = 0; i <= 155; i++) {
      const x = i / 155,
        y =
          0.5 +
          0.46 *
            sin(PI * x) ** 0.8 *
            sin((2 + active) * PI * x + q * 3.6 + t * 0.9) *
            cos(q * 2 + 0.7 * x + t * 0.32) *
            open;
      c.lineTo(x * w, h * y);
    }
    c.globalAlpha = 0.52;
    c.strokeStyle = j < 27 ? "#12553e" : "#c65c24";
    c.lineWidth = 0.85;
    c.stroke();
  }
}
function sculpture(c, w, h, p, n) {
  c.translate(w / 2, h * 0.48);
  const r = Math.min(w * 0.32, h * 0.37),
    turn = t * 0.38 + p * 0.85;
  for (let j = 0; j < 77; j++) {
    const v = j / 76,
      b = v * PI,
      tilt = turn * 0.44 + v * PI;
    c.beginPath();
    for (let i = 0; i <= 105; i++) {
      const a = (i / 105) * PI * 2;
      let x, y;
      if (n === 0) {
        const R = 0.78 + 0.23 * sin(3 * a + turn + v * 3);
        x = R * cos(a) + 0.26 * cos(b * 2);
        y = R * sin(a) + 0.24 * sin(b * 2);
      } else if (n === 1) {
        const X = cos(a) * 0.84,
          Y = sin(a) * 0.44;
        x = X * cos(tilt) - Y * sin(tilt) + 0.38 * cos(b);
        y = 0.56 * (X * sin(tilt) + Y * cos(tilt)) + 1.24 * (v - 0.5);
      } else {
        const R = 0.57 + 0.44 * v + 0.065 * cos(6 * a + turn + v * 3),
          angle = a + turn * 0.36;
        x = R * cos(angle);
        y = R * sin(angle) * (0.76 + 0.21 * cos(v * PI + turn)) + 0.15 * sin(a * 3 + b + turn);
      }
      c.lineTo(x * r, y * r);
    }
    c.strokeStyle = j > 55 ? "#ca5e1b" : "#17573d";
    c.globalAlpha = 0.34 + 0.22 * sin(b);
    c.lineWidth = 0.72;
    c.stroke();
  }
}
function echo(c, w, h) {
  const impact = paused ? 0 : Math.exp(-(t - answered) * 1.6);
  for (let j = 0; j < 54; j++) {
    const q = j / 53,
      x = 4 + (w - 8) * q,
      a = Math.abs(
        (0.16 + 0.18 * sin(PI * q * 3 + t) + impact * 0.25 * cos(11 * q - 5 * t)) * sin(PI * q),
      );
    c.fillStyle = j % 9 === answer ? "#ca5e1b" : "#356447";
    c.fillRect(x, h * (0.48 - a), 2, h * (0.04 + 2 * a));
  }
}
function sea(c, w, h, p) {
  const horizon = h * 0.61,
    x = w * 0.5,
    r = Math.min(w * 0.135, h * 0.205),
    y = horizon - r * (1.3 - 1.65 * p + 0.06 * sin(t));
  const sky = c.createLinearGradient(0, 0, 0, h);
  ["#faf6e8", "#faeac3", "#ffb969", "#b45226", "#381f18", "#101111"].forEach((color, i) =>
    sky.addColorStop([0, 0.25, 0.52, 0.61, 0.72, 1][i], color),
  );
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  c.save();
  c.beginPath();
  c.rect(0, 0, w, horizon);
  c.clip();
  c.fillStyle = "#fffad9";
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
  for (let j = 0; j < 4; j++) {
    c.beginPath();
    c.moveTo(0, horizon);
    for (let i = 0; i <= 320; i++) {
      const u = i / 320;
      c.lineTo(
        w * u,
        horizon -
          h *
            (0.33 - 0.065 * j) *
            Math.pow(Math.abs(2 * u - 1), 1.14) *
            (1 + 0.21 * cos(17 * u + j * 2 + t * 0.11) + 0.12 * sin(34 * u + j)),
      );
    }
    c.lineTo(w, horizon);
    c.fillStyle = ["#d89051", "#a85634", "#593226", "#211b18"][j];
    c.fill();
  }
  c.restore();
  for (let j = 0; j < 105; j++) {
    const v = j / 105,
      b = horizon + h * 0.39 * v * v,
      flow = t * 1.3 + j * 2.4;
    c.globalAlpha = (1 - v) ** 1.6;
    c.fillStyle = j % 3 ? "#ff9950" : "#ffe0a0";
    const l = (0.2 + 0.85 * Math.abs(sin(flow))) * (r + v * w * 0.17);
    c.fillRect(x - l / 2 + sin(flow * 1.4) * v * w * 0.12, b, l, 0.6 + v * 1.8);
    for (let k = 0; k < 10; k++)
      c.fillRect(
        w * (0.5 + 0.52 * sin(k * 51 + j * 31 + t * 0.03)),
        b,
        2 + w * 0.045 * (1 + sin(k + flow)),
        0.65,
      );
  }
}
const reveals = [
  ...document.querySelectorAll(".paper h2,.process article,.demo,.faq details,#contact>*,footer"),
];
function score() {
  const vh = innerHeight,
    still = paused;
  remote.hidden = scrollY < $(".journey").offsetHeight - vh * 0.9;
  const state = paused ? "Play motion" : "Pause motion";
  if (remote.getAttribute("aria-label") !== state) {
    remote.setAttribute("aria-label", state);
    remote.textContent = button.textContent;
  }
  for (const el of reveals) {
    const b = el.getBoundingClientRect();
    if (b.bottom < 0 || b.top > vh) continue;
    const k =
      still || el.matches(":focus-within")
        ? 1
        : ease((vh - b.top) / Math.min(el.offsetHeight, 155, vh * 0.2));
    el.style.opacity = 0.35 + 0.65 * k;
    el.style.translate = `0 ${(1 - k) * 20}px`;
  }
  instruments.forEach((el, i) => {
    const b = el.getBoundingClientRect();
    if (b.bottom < 0 || b.top > vh) return;
    const w = b.width,
      h = b.height,
      d = Math.min(devicePixelRatio, 2),
      pw = Math.round(w * d),
      ph = Math.round(h * d);
    if (el.width !== pw || el.height !== ph) {
      el.width = pw;
      el.height = ph;
    }
    const c = el.getContext("2d");
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, w, h);
    c.save();
    const p = still ? 0.5 : clamp((vh - b.top) / (vh + h));
    if (i === 0) signal(c, w, h);
    else if (i < 4) sculpture(c, w, h, p, i - 1);
    else if (i === 4) echo(c, w, h);
    else if (i === 5) sea(c, w, h, p);
    else {
      c.globalCompositeOperation = "lighter";
      sculpture(c, w, h, p, 0);
    }
    c.restore();
  });
}
new ResizeObserver(() => {
  measure();
  wake();
}).observe(frame);
addEventListener("resize", () => {
  measure();
  wake();
});
measure();
control();
score();

(() => {
  const root = document.querySelector(".ts-play");
  if (!root || !window.Path2D) return;
  const get = (s) => root.querySelector(s);
  const grid = get(".tp-grid"),
    art = get(".tp-art");
  const [row, col, value] = root.querySelectorAll(".tp-tools input");
  const [flip, reset] = root.querySelectorAll(".tp-tools button");
  const status = get("[role=status]");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return;
  // Four by four coverage samples per pixel of the original 16-unit vector.
  const path = new Path2D(art.querySelector("path").getAttribute("d"));
  const size = 16,
    initial = 7 * size + 7;
  const x = (i) => i % size,
    y = (i) => Math.floor(i / size);
  const original = Uint8Array.from({ length: size * size }, (_, i) => {
    let coverage = 0;
    for (let a = 0; a < 4; a++)
      for (let b = 0; b < 4; b++) {
        if (ctx.isPointInPath(path, x(i) + (a + 0.5) / 4, y(i) + (b + 0.5) / 4)) coverage++;
      }
    const t = (x(i) * 0.6 + y(i)) / 24;
    const light = 4 + 5 * Math.sin(Math.PI * t) ** 4;
    return Math.round((light * coverage) / 16);
  });
  const pixels = original.slice();
  const cells = [];
  function draw(i) {
    cells[i].firstChild.textContent = cells[i].dataset.v = String(pixels[i]);
  }
  for (let r = 0; r < size; r++) {
    const line = document.createElement("div");
    line.setAttribute("role", "row");
    grid.append(line);

    for (let c = 0; c < size; c++) {
      const tile = document.createElement("div");
      tile.setAttribute("role", "gridcell");
      tile.tabIndex = -1;
      tile.append(document.createElement("span"));
      line.append(tile);
      cells.push(tile);
      draw(cells.length - 1);
    }
  }
  let current = initial;
  function choose(i, focus = false) {
    cells[current].tabIndex = -1;
    current = i;
    row.value = y(i) + 1;
    col.value = x(i) + 1;
    value.value = pixels[i];
    cells[i].tabIndex = 0;
    if (focus) cells[i].focus();
  }
  function report(prefix = "") {
    status.textContent =
      prefix + "Row " + (y(current) + 1) + ", column " + (x(current) + 1) + ", brightness " + pixels[current];
  }
  // Only the reflection animates. The underlying values are always legible and stable.
  let shine;
  function sweep() {
    if (motion.matches || document.body.classList.contains("paused") || !grid.animate) return;
    shine?.cancel();
    shine = grid.animate([{ backgroundPosition: "100% 0" }, { backgroundPosition: "0% 0" }], {
      duration: 1750,
      easing: "ease-in-out",
    });
  }
  function invert(i, focus = false, v = 9 - pixels[i]) {
    pixels[i] = v;
    draw(i);
    choose(i, focus);
    if (!motion.matches && !document.body.classList.contains("paused") && cells[i].animate) {
      cells[i].animate([{ transform: "scale(.8)" }, { transform: "scale(1)" }], {
        duration: 230,
        easing: "ease-out",
      });
    }
  }
  // One tab stop for the grid; the larger fields offer a precise alternative to tapping.
  for (const input of [row, col, value]) {
    // WebKit can collapse a focus selection when it finishes placing the caret.
    // Restore it only on first entry; leave edits, spinners and later taps alone.
    let entering = false;
    function cancelSelection() {
      entering = false;
    }
    input.addEventListener("pointerdown", (event) => {
      entering = event.button === 0 && document.activeElement !== input;
    });
    input.addEventListener("pointercancel", cancelSelection);
    input.addEventListener("focus", () => input.select());
    input.addEventListener("click", () => {
      if (!entering) return;
      requestAnimationFrame(() => {
        if (entering && document.activeElement === input) input.select();
        cancelSelection();
      });
    });
    input.addEventListener("input", () => {
      cancelSelection();
      const n = input.valueAsNumber;
      if (!Number.isInteger(n) || !input.validity.valid) return;
      if (input === value) invert(current, false, n);
      else choose(input === row ? (n - 1) * size + x(current) : y(current) * size + n - 1);
      report();
    });
    input.addEventListener("blur", () => {
      cancelSelection();
      choose(current);
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        choose(current);
        input.select();
      }
    });
  }
  window.addEventListener("pageshow", () => choose(current));
  flip.onclick = () => {
    invert(current);
    report();
  };
  reset.onclick = () => {
    stroke = null;
    pixels.set(original);
    cells.forEach((_, i) => draw(i));
    choose(initial);
    report("Monogram restored. ");
    sweep();
  };
  grid.onkeydown = (e) => {
    if (stroke) return;
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const i = cells.indexOf(e.target);
    const [r, c] = [y(i), x(i)];
    const moves = {
      ArrowLeft: c ? i - 1 : i,
      ArrowRight: c < size - 1 ? i + 1 : i,
      ArrowUp: r ? i - size : i,
      ArrowDown: r < size - 1 ? i + size : i,
      Home: i - c,
      End: i - c + size - 1,
    };
    if (e.key === " " || e.key === "Enter") {
      if (!e.repeat) {
        invert(i, true);
        report();
      }
    } else if (Object.hasOwn(moves, e.key)) choose(moves[e.key], true);
    else return;
    e.preventDefault();
  };
  // Native click for touch and assistive technology. No touch capture or scroll suppression.
  let stroke = null;
  grid.onpointerdown = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const i = cells.indexOf(e.target);
    if (i < 0) return;
    stroke = { id: e.pointerId, start: i, seen: new Set() };
    grid.setPointerCapture(e.pointerId);
  };
  function touchCell(i) {
    if (!stroke.seen.has(i)) {
      invert(i);
      stroke.seen.add(i);
    } else choose(i);
  }
  function extend(e) {
    if (stroke?.id !== e.pointerId) return;
    const i = cells.indexOf(document.elementFromPoint(e.clientX, e.clientY));
    const from = stroke.start;
    if (i === from) return;
    // Do not interpolate through the grid between disjoint strokes.
    if (i < 0) {
      if (from >= 0) stroke.breakAt = from;
      stroke.start = -1;
      return;
    }
    if (from < 0) {
      if (!stroke.seen.size) touchCell(stroke.breakAt);
      touchCell(i);
    } else {
      const steps = Math.max(Math.abs(x(i) - x(from)), Math.abs(y(i) - y(from)));
      for (let k = 0; k <= steps; k++) {
        const j =
          Math.round(y(from) + ((y(i) - y(from)) * k) / steps) * size +
          Math.round(x(from) + ((x(i) - x(from)) * k) / steps);
        touchCell(j);
      }
    }
    stroke.start = i;
  }
  grid.onpointermove = extend;
  grid.onpointerup = (e) => {
    if (stroke?.id !== e.pointerId) return;
    extend(e);
    if (!stroke.seen.size && stroke.start >= 0) touchCell(stroke.start);
    stroke = null;
    cells[current].focus({ preventScroll: true });
    report();
  };
  grid.onlostpointercapture = grid.onpointercancel = () => {
    stroke = null;
  };
  grid.onclick = (e) => {
    const i = cells.indexOf(e.target);
    if (i >= 0) {
      invert(i);
      report();
    }
  };
  choose(initial);
  art.setAttribute("aria-hidden", "true");
  get(".tp-field").classList.add("tp-live");
  get(".tp-tools").hidden = grid.hidden = get(".tp-help").hidden = false;
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          sweep();
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(grid);
  }
  motion.addEventListener?.("change", () => {
    if (motion.matches) shine?.cancel();
  });
})();

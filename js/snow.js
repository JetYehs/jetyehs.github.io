/*
 * snow.js
 *
 * In December this lays a thin line of snow along the top of the outlined glass and every game cover.
 * The snow follows each outline's curve, is thickest on top and thins out to nothing down the sides.
 * Along the way its top and bottom edges each pass through randomly spaced nodes of random height, so no two lines look the same.
 * Each line is drawn as a small picture that the element's ::after shows (see the end of style.css).
 * If the element changes size, like the search bar widening when it's clicked, or a game's cover grows under the cursor,
 * the snow breaks into a few small flakes that fall away. Once things are still again it slowly fades back in with a new shape.
 */

(() => {
   const SELECTOR = ".search-floating, .random-game-button, .sidebar-toggle, #fullscreen-button, .not-found-button, .sidebar li.selectedButton, .line-game";
   // This is how far the picture reaches past the element on every side, matching the inset in style.css
   const PAD = 8;
   // This is the snow's thickness on top before the nodes vary it
   const THICKNESS = 3.2;
   // This is how far the snow hangs inside the outline before the nodes vary it. It never goes under about 1.2px, so it always covers the outline's line
   const INSIDE = 1.8;

   // Each element keeps its own random nodes, one set for the top edge and one for the bottom, so its snow stays the same while it resizes
   const nodesFor = { top: new WeakMap(), bottom: new WeakMap() };
   // This is the range each edge's nodes pick from, as a multiple of THICKNESS for the top and INSIDE for the bottom
   const RANGE = { top: [0.45, 1.7], bottom: [0.65, 2.2] };

   // This gives one edge's height, as a multiple, at a distance along the outline.
   // The nodes are 7 to 18px apart and are eased between, so the edge rises and falls smoothly
   const heightAt = (edge, el, distance) => {
      const [min, max] = RANGE[edge];
      const pick = () => min + Math.random() * (max - min);
      let nodes = nodesFor[edge].get(el);
      if (!nodes) nodesFor[edge].set(el, (nodes = [{ at: 0, value: pick() }]));
      while (nodes.at(-1).at < distance + 20) nodes.push({ at: nodes.at(-1).at + 7 + Math.random() * 11, value: pick() });

      const next = nodes.findIndex((node) => node.at > distance);
      const a = nodes[next - 1];
      const b = nodes[next];
      const t = (distance - a.at) / (b.at - a.at);
      return a.value + (b.value - a.value) * (1 - Math.cos(t * Math.PI)) / 2;
   };

   // This finds the box and corner roundness of what the snow sits on
   const shapeOf = (el) => {
      const width = el.offsetWidth;
      const height = el.offsetHeight;
      const radiusText = getComputedStyle(el).borderTopLeftRadius;
      const radius = radiusText.endsWith("%") ? (parseFloat(radiusText) / 100) * width : parseFloat(radiusText) || 0;
      return { x: 0, y: 0, width, height, radius: el.matches(".line-game") ? 6 : radius };
   };

   // This walks the top half of the outline in small steps: down the left corner's curve, along the top, and round the right corner.
   // Each step gives a point on the outline and the direction pointing out of it
   const outlinePoints = ({ x, y, width, height, radius }) => {
      const r = Math.min(radius, width / 2, height / 2);
      const points = [];
      const arc = (cx, cy, from, to) => {
         const steps = Math.max(2, Math.ceil((r * Math.abs(to - from)) / 1.5));
         for (let i = 0; i <= steps; i++) {
            const angle = from + ((to - from) * i) / steps;
            points.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle), nx: Math.cos(angle), ny: Math.sin(angle) });
         }
      };

      if (r > 0) arc(x + r, y + r, Math.PI, Math.PI * 1.5);
      const flatSteps = Math.max(1, Math.ceil((width - 2 * r) / 1.5));
      for (let i = 0; i <= flatSteps; i++) points.push({ x: x + r + ((width - 2 * r) * i) / flatSteps, y, nx: 0, ny: -1 });
      if (r > 0) arc(x + width - r, y + r, Math.PI * 1.5, Math.PI * 2);
      return points;
   };

   // This keeps what each element's snow is drawn at: its size, and points along the middle of the snow with its thickness there, for the flakes
   const drawn = new WeakMap();
   const everDrawn = new WeakSet();

   // This draws an element's snow
   const draw = (el) => {
      const shape = shapeOf(el);
      if (!shape || !shape.width || !shape.height) return;

      const points = outlinePoints(shape);
      let distance = 0;
      points.forEach((point, i) => {
         if (i) distance += Math.hypot(point.x - points[i - 1].x, point.y - points[i - 1].y);
         point.distance = distance;
      });

      // The snow is as thick as the outline faces upward, and it also eases in over the first and last few pixels
      const outer = [];
      const inner = [];
      const middle = [];
      for (const point of points) {
         const facingUp = Math.max(0, -point.ny);
         const ends = Math.min(1, point.distance / 6, (distance - point.distance) / 6);
         const amount = facingUp * ends;
         const out = THICKNESS * heightAt("top", el, point.distance) * amount;
         const into = INSIDE * heightAt("bottom", el, point.distance) * amount;
         outer.push(`${(point.x + point.nx * out + PAD).toFixed(1)} ${(point.y + point.ny * out + PAD).toFixed(1)}`);
         inner.push(`${(point.x - point.nx * into + PAD).toFixed(1)} ${(point.y - point.ny * into + PAD).toFixed(1)}`);
         if (amount > 0.15) middle.push({ x: point.x + (point.nx * (out - into)) / 2, y: point.y + (point.ny * (out - into)) / 2, thickness: out + into });
      }

      const width = el.offsetWidth + PAD * 2;
      const height = el.offsetHeight + PAD * 2;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><path fill="#f4f8ff" d="M${outer.join("L")}L${inner.reverse().join("L")}Z"/></svg>`;
      el.style.setProperty("--snow-img", `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
      drawn.set(el, { width: shape.width, height: shape.height, middle });
      everDrawn.add(el);
   };

   const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

   // This breaks an element's snow apart: the line goes, and in its place a few small flakes lift a little and fall as they fade
   const shatter = (el, { middle }) => {
      el.style.removeProperty("--snow-img");
      const box = el.getBoundingClientRect();
      if (reduceMotion.matches || !box.width || !middle.length) return;

      const layer = document.createElement("div");
      layer.style.cssText = "position: fixed; inset: 0; z-index: 10000; pointer-events: none; overflow: hidden";
      document.body.append(layer);

      // About one flake every 12px of snow, at most 28, sized by how thick the snow was there
      const count = Math.min(28, Math.max(3, Math.round(middle.length / 8)));
      let longest = 0;
      for (let n = 0; n < count; n++) {
         const point = middle[Math.floor(((n + Math.random()) / count) * middle.length)];
         const size = Math.max(1.5, point.thickness * (0.4 + Math.random() * 0.4));
         const flake = document.createElement("div");
         flake.style.cssText = `position: absolute; left: ${box.left + point.x - size / 2}px; top: ${box.top + point.y - size / 2}px; width: ${size}px; height: ${size}px;
            border-radius: 50%; background: #f4f8ff; box-shadow: 0 0 2px rgba(255, 255, 255, 0.5)`;
         layer.append(flake);

         const drift = (Math.random() - 0.5) * 14;
         const rise = 2 + Math.random() * 4;
         const fall = 10 + Math.random() * 14;
         const duration = 500 + Math.random() * 350;
         longest = Math.max(longest, duration);
         flake.animate(
            [
               { transform: "translate(0, 0)", opacity: 1 },
               { transform: `translate(${drift * 0.4}px, ${-rise}px)`, opacity: 0.9, offset: 0.3 },
               { transform: `translate(${drift}px, ${fall}px) scale(0.4)`, opacity: 0 },
            ],
            { duration, easing: "cubic-bezier(0.25, 0.6, 0.45, 1)", fill: "forwards" },
         );
      }
      setTimeout(() => layer.remove(), longest + 100);
   };

   // After breaking, snow waits this long once things are still, then fades back in with a fresh random shape (the fade is in style.css)
   const REGROW_DELAY = 2000;
   const regrowTimers = new WeakMap();
   const hovered = new WeakSet();

   // The new snow is drawn once at full size and the fade starts over from the beginning
   const regrow = (el) => {
      nodesFor.top.delete(el);
      nodesFor.bottom.delete(el);
      el.classList.remove("snow-regrow");
      draw(el);
      void el.offsetWidth;
      el.classList.add("snow-regrow");
   };

   const scheduleRegrow = (el) => {
      clearTimeout(regrowTimers.get(el));
      regrowTimers.set(
         el,
         setTimeout(() => el.isConnected && !hovered.has(el) && regrow(el), REGROW_DELAY),
      );
   };

   const breakSnow = (el) => {
      clearTimeout(regrowTimers.get(el));
      el.classList.remove("snow-regrow");
      const snow = drawn.get(el);
      if (!snow) return;
      drawn.delete(el);
      shatter(el, snow);
   };

   // While the page is still loading, things shift as fonts and icons arrive, so until then a change in size just redraws the snow
   let settled = false;
   const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
   Promise.all([loaded, document.fonts.ready]).then(() => requestAnimationFrame(() => requestAnimationFrame(() => (settled = true))));

   // This draws an element's snow the first time it has a size. Once the page has settled, a change in size breaks the snow,
   // and it builds back up once the size has stayed the same for a moment
   const resizes = new ResizeObserver((entries) =>
      entries.forEach(({ target: el }) => {
         if (!settled || !everDrawn.has(el)) return draw(el);
         const snow = drawn.get(el);
         if (snow && Math.abs(el.offsetWidth - snow.width) < 1 && Math.abs(el.offsetHeight - snow.height) < 1) return;
         breakSnow(el);
         scheduleRegrow(el);
      }),
   );

   // A game's cover grows when the cursor is over it, so its snow breaks then, and fades back in after the cursor leaves.
   // Touch screens don't grow the cover, so a tap leaves it
   const canHover = window.matchMedia("(hover: hover)");
   const onEnter = (event) => {
      if (event.pointerType !== "mouse" || !canHover.matches) return;
      hovered.add(event.currentTarget);
      breakSnow(event.currentTarget);
   };
   const onLeave = (event) => {
      if (!hovered.delete(event.currentTarget)) return;
      scheduleRegrow(event.currentTarget);
   };

   const watched = new WeakSet();
   const watch = (root) => {
      const found = root.matches?.(SELECTOR) ? [root] : [];
      found.push(...(root.querySelectorAll?.(SELECTOR) ?? []));
      for (const el of found) {
         if (watched.has(el)) continue;
         watched.add(el);
         resizes.observe(el);
         if (el.matches(".line-game")) {
            el.addEventListener("pointerenter", onEnter);
            el.addEventListener("pointerleave", onLeave);
         }
      }
   };

   // Games and buttons are added after the page loads, so new ones are picked up as they appear
   const start = () => {
      watch(document.body);
      new MutationObserver((mutations) => mutations.forEach((mutation) => mutation.addedNodes.forEach(watch))).observe(document.body, { childList: true, subtree: true });
   };

   if (document.body) start();
   else document.addEventListener("DOMContentLoaded", start);
})();

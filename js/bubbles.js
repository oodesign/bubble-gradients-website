// Plays bubble gradients on the page, with the same CSS technique as the
// plugin's "Export as code": soft round blobs mixed with hard-light inside a
// blurred group, each moving with a CSS animation. Any element with
// data-bubbles="<scene number>" becomes a live gradient.
//
//   data-bubbles="3"        show scene 3 from js/gradients.js
//   data-mouse              add the blob that follows the mouse
//   data-paused             start still; plays while hovered (used in the gallery)

(function () {
  const DATA = window.BUBBLE_GRADIENTS;
  const unit = (n) => `calc(var(--unit) * ${n})`;

  /** Build the layer for one scene inside `box`. Returns the layer element. */
  function render(box, sceneIndex, withMouse) {
    const scene = DATA.scenes[sceneIndex % DATA.scenes.length];
    const [from, to, angle] = scene.bg;

    const layer = document.createElement('div');
    layer.className = 'bubbles-layer';
    layer.style.background = `linear-gradient(${angle}deg, ${from}, ${to})`;

    const group = document.createElement('div');
    group.className = 'bubbles-group';
    group.style.filter = `blur(${unit(DATA.blur)})`;
    layer.append(group);

    for (const [x, y, r, color, kind, reach, seconds, phase, reverse, pivot] of scene.b) {
      const blob = document.createElement('div');
      blob.className = 'bubble';
      blob.style.left = `calc(${x * 100}% - ${unit(r)})`;
      blob.style.top = `calc(${y * 100}% - ${unit(r)})`;
      blob.style.width = blob.style.height = unit(r * 2);

      const fill = document.createElement('div');
      fill.className = 'bubble-fill';
      fill.style.background = color;
      blob.append(fill);

      if (kind === 'o') {
        // Circle around a point beside the blob.
        const dx = Math.cos(pivot) * reach;
        const dy = Math.sin(pivot) * reach;
        const delay = -phase * seconds;
        blob.style.transformOrigin = `calc(50% + ${unit(dx)}) calc(50% + ${unit(dy)})`;
        blob.style.animation = `bubble-orbit ${seconds}s linear ${delay}s infinite ${reverse ? 'reverse' : 'normal'}`;
      } else {
        // Up and down, smoothly, like a lava lamp.
        const a = 2 * Math.PI * phase * (reverse ? -1 : 1);
        const progress = ((((a + Math.PI / 2) / (2 * Math.PI)) % 1) + 1) % 1;
        blob.style.setProperty('--reach', unit(reach));
        blob.style.animation = `bubble-up-down ${seconds / 2}s cubic-bezier(0.37, 0, 0.63, 1) ${-progress * seconds}s infinite alternate`;
      }
      group.append(blob);
    }

    if (withMouse) {
      const size = DATA.mouseSize;
      const blob = document.createElement('div');
      blob.className = 'bubble bubble-mouse';
      blob.style.width = blob.style.height = unit(size);
      blob.style.left = `calc(var(--mx, 0.5) * 100% - ${unit(size / 2)})`;
      blob.style.top = `calc(var(--my, 0.5) * 100% - ${unit(size / 2)})`;
      const fill = document.createElement('div');
      fill.className = 'bubble-fill';
      fill.style.background = scene.m;
      blob.append(fill);
      group.append(blob);
    }

    box.append(layer);
    return layer;
  }

  /** Swap a box to another scene with a soft crossfade. */
  function show(box, sceneIndex) {
    const withMouse = box.hasAttribute('data-mouse');
    const old = box.querySelectorAll('.bubbles-layer');
    const layer = render(box, sceneIndex, withMouse);
    box.dataset.bubbles = String(sceneIndex);
    if (old.length) {
      layer.style.opacity = '0';
      requestAnimationFrame(() => requestAnimationFrame(() => (layer.style.opacity = '1')));
      setTimeout(() => old.forEach((o) => o.remove()), 900);
    }
  }

  /** The blob that glides after the mouse (hero only). */
  function followMouse(box) {
    const target = { x: 0.62, y: 0.55 };
    const current = { ...target };
    // Listen on the whole section, not just the gradient: the headline and
    // buttons sit on top of the gradient and would otherwise hide the mouse.
    const area = box.closest('section') || box;
    area.addEventListener('pointermove', (e) => {
      const rect = box.getBoundingClientRect();
      target.x = (e.clientX - rect.left) / rect.width;
      target.y = (e.clientY - rect.top) / rect.height;
    });
    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const ease = 1 - Math.exp(-dt * 3);
      current.x += (target.x - current.x) * ease;
      current.y += (target.y - current.y) * ease;
      box.style.setProperty('--mx', current.x);
      box.style.setProperty('--my', current.y);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Set up every live gradient on the page.
  for (const box of document.querySelectorAll('[data-bubbles]')) {
    box.classList.add('bubbles');
    show(box, Number(box.dataset.bubbles) || 0);
    if (box.hasAttribute('data-mouse')) followMouse(box);
    if (box.hasAttribute('data-paused')) {
      box.classList.add('is-paused');
      box.addEventListener('pointerenter', () => box.classList.remove('is-paused'));
      box.addEventListener('pointerleave', () => box.classList.add('is-paused'));
    }
  }

  // Shuffle buttons: data-shuffle="<id>[,<id>…]" data-scenes="0,1,2…"
  // With several boxes, each shows a different scene from the same list.
  for (const button of document.querySelectorAll('[data-shuffle]')) {
    const boxes = button.dataset.shuffle.split(',').map((id) => document.getElementById(id.trim()));
    const list = (button.dataset.scenes || '0').split(',').map(Number);
    const spread = Math.max(1, Math.floor(list.length / boxes.length));
    let i = Math.max(0, list.indexOf(Number(boxes[0].dataset.bubbles)));
    button.addEventListener('click', () => {
      i = (i + 1) % list.length;
      boxes.forEach((box, k) => show(box, list[(i + k * spread) % list.length]));
    });
  }

  // Pause gradients that are off screen, to save battery.
  const watcher = new IntersectionObserver((entries) => {
    for (const entry of entries) entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
  });
  document.querySelectorAll('.bubbles').forEach((box) => watcher.observe(box));
})();

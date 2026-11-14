// Small page settings, in one place.

// The plugin's page on Figma Community. Every "Get it on Figma" button uses
// this link.
const FIGMA_URL = 'https://www.figma.com/community/plugin/1703554735985419032/bubble-gradients';

for (const link of document.querySelectorAll('[data-figma]')) {
  link.href = FIGMA_URL;
}

document.getElementById('year').textContent = String(new Date().getFullYear());

// FAQ: open and close answers smoothly instead of jumping.
for (const item of document.querySelectorAll('details')) {
  const summary = item.querySelector('summary');
  const answer = item.querySelector('p');
  summary.addEventListener('click', (event) => {
    event.preventDefault();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      item.open = !item.open;
      return;
    }
    const timing = { duration: 280, easing: 'cubic-bezier(0.2, 0, 0, 1)' };
    if (!item.open) {
      item.open = true;
      const height = answer.offsetHeight;
      answer.animate([{ height: '0px', opacity: 0 }, { height: `${height}px`, opacity: 1 }], timing);
    } else {
      const height = answer.offsetHeight;
      answer
        .animate([{ height: `${height}px`, opacity: 1 }, { height: '0px', opacity: 0 }], timing)
        .finished.then(() => (item.open = false));
    }
  });
}

// Menu links scroll smoothly to their section. About 0.6 s with a gentle
// ease-in-out (a little longer for very long jumps, never more than 0.8 s),
// stopping just below the fixed header.
const HEADER_HEIGHT = 64;
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', (event) => {
    const id = link.getAttribute('href');
    const target = id === '#top' || id === '#' ? document.body : document.querySelector(id);
    if (!target) return;
    event.preventDefault();
    const start = window.scrollY;
    const end = target === document.body ? 0 : target.getBoundingClientRect().top + start - HEADER_HEIGHT;
    const distance = end - start;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo(0, end);
    } else {
      const duration = Math.min(800, 500 + Math.abs(distance) / 20);
      const began = performance.now();
      const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const step = (now) => {
        const t = Math.min(1, (now - began) / duration);
        window.scrollTo(0, start + distance * ease(t));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    history.pushState(null, '', id);
  });
}

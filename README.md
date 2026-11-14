# bubblegradients.com

Landing page for the **Bubble gradients** Figma plugin. Plain HTML, CSS and a
little JavaScript: no build step, so the files here *are* the website, and
GitHub Pages can publish them directly.

## Files

- `index.html` — the page and all its text
- `styles.css` — the look (same visual language as the plugin)
- `js/gradients.js` — the gradients shown on the page, made with the plugin's Shuffle
- `js/bubbles.js` — plays those gradients live (same CSS technique as the plugin's Export as code)
- `js/site.js` — page settings: **put the Figma Community link here** (`FIGMA_URL`) once the plugin is published
- `assets/` — the icon

## Edit and preview

Open the folder in a terminal and run:

```
python3 -m http.server 5190
```

then visit http://localhost:5190.

To show a different gradient somewhere, change the number in `data-bubbles="…"`
in `index.html` (it picks a scene from `js/gradients.js`).

## Publishing on GitHub Pages

1. Push to the `main` branch of `oodesign/bubble-gradients-website`.
2. On GitHub: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**.
3. Custom domain: enter `bubblegradients.com` in the same Pages settings, add the DNS records at the domain registrar, then tick **Enforce HTTPS**.

# Portfolio — Full Stack Developer

An editorial, dark-mode portfolio built after the visual language of
[playmaker.studio](https://www.playmaker.studio/): oversized condensed type,
a signature script accent, mono micro-labels, an acid highlight, a big work
grid, and a numbered fullscreen menu.

Everything is plain HTML / CSS / JS — no build step, no dependencies.

---

## Quick start (Windows)

**Double-click `run.bat`** in this folder.

- Starts a local server on the first free port, starting at `5173`.
- Opens the site in your default browser automatically.
- Keep the black window open while you browse. Press `Ctrl+C` or close it to stop.
- If Python 3 and Node.js are both missing, it opens `index.html` directly instead.
- Optional: `run.bat --no-open` starts the server without launching a browser.

---

## 1. Add your photo

Save your portrait as:

```
assets/img/me.jpg
```

That's it. The hero automatically shows it. If the file is missing, the design
falls back to `assets/img/me-placeholder.svg`, so the page never looks broken.

Tips:

- Portrait crop, 3:4 (e.g. 900 × 1200 px) works best.
- The image is shown in grayscale and turns full colour on hover.
- Keep the face roughly centred; the frame crops from the centre.

## 2. Make it yours

Search the project for these placeholders and replace them:

| Placeholder | Where |
|---|---|
| `hello@yourname.dev` | header, menu, contact, footer |
| `+91 00000 00000` / `tel:+910000000000` | header, menu, contact, footer |
| `github.com/yourname` | menu, rail, contact, footer |
| `linkedin.com/in/yourname` | menu, rail, contact, footer |
| `x.com/yourname` | menu, rail, contact, footer |
| `India — working worldwide` | hero, menu, contact, footer |
| `Asia/Kolkata` + `IST` | `assets/js/main.js` (local time), footer label |
| `EST. 2021`, `© 2026` | hero meta + footer |
| Project cards | `index.html` → `.project` blocks |
| Stats (`5+`, `32+`, `14`, `99%`) | `index.html` → `.stats`, `data-count` |

### Name in the wordmark

The wordmark is intentionally generic: `full—stack.` in the top-left.
To use your name instead, change the `.brand` markup near the top of
`index.html`:

```html
<a class="brand" href="#home">
  first<span class="brand__dash">—</span>last<span class="brand__dot">.</span>
</a>
```

The footer's giant `FULL—STACK` can be changed the same way
(`.footer__wordmark`).

## 3. Replace the project links

Each project card currently links to `#contact`. Point them at real case
studies or repositories:

```html
<a class="project" href="https://your-case-study" target="_blank" rel="noopener" ...>
```

## 4. Run it

Just double-click `index.html`.

For a local server (needed if you later add fetch/AJAX):

```powershell
cd C:\Users\Admin\portfolio
python -m http.server 5173
# open http://localhost:5173
```

## 5. Deploy

Drag the whole `portfolio` folder into Netlify Drop, or push it to GitHub and
connect Vercel / Cloudflare Pages. There is no build command and no output
directory — the folder itself is the site.

---

## Structure

```
portfolio/
├─ index.html
├─ README.md
└─ assets/
   ├─ css/style.css
   ├─ js/main.js
   └─ img/
      ├─ me.jpg              ← add your photo here
      └─ me-placeholder.svg  ← fallback, can be deleted once you add me.jpg
```

## Details worth knowing

- **Fonts** load from Google Fonts (Anton, Inter Tight, JetBrains Mono,
  Sacramento). Offline, the page falls back to system fonts.
- **Motion** respects `prefers-reduced-motion` everywhere.
- **Custom cursor** only appears on precise pointers (mouse), never on touch.
- **Menu** is keyboard accessible: `Esc` closes it, focus styles are visible.
- The local-time block uses `Asia/Kolkata`; edit `timeZone` in
  `assets/js/main.js` if you live elsewhere.

# CodeForces Dark Mode Extension

A lightweight, minimal dark mode extension for CodeForces with a simple toggle button.

## 🌙 Features

- **One-click toggle** (🌙/☀️ button in top-right corner)
- **Auto-inverted dark theme** optimized for readability
- **Persistent state** — Your preference is saved across sessions
- **Instant application** — Dark mode loads before page renders (no flicker)
- **Dynamic content support** — Works with AJAX page loads
- **Minimal** — Only 3 active files, no unnecessary dependencies

## 📁 Project Structure

```
├── manifest.json          # Extension configuration (Manifest V3)
├── content-script.js      # All dark mode logic (toggle, inject CSS, state management)
├── dark-mode.css          # Auto-inverted dark theme stylesheet
├── background.js          # Service worker (minimal, required by Manifest V3)
├── ARCHITECTURE.md        # Detailed explanation of how everything works
├── README.md              # This file
└── .gitignore             # Git ignore rules
```

## 🚀 Installation & Setup

### Load as Unpacked Extension (Chrome, Edge, Brave)

1. **Clone or download** this repository
2. **Open** `chrome://extensions` (or `edge://extensions` for Edge)
3. **Enable** "Developer mode" (toggle in top-right corner)
4. **Click** "Load unpacked"
5. **Select** this project folder

The extension will appear in your extensions list and is ready to use!

## 💻 How to Use

1. **Visit** `codeforces.com` or `codeforces.ru`
2. **Look** for the toggle button in the **top-right corner** of the page
3. **Click** the button to enable/disable dark mode
   - 🌙 = Dark mode OFF
   - ☀️ = Dark mode ON
4. Your preference is **automatically saved** for next time

## 🔧 How It Works

**Quick Overview:**
- Content script runs on CodeForces pages
- Checks if you previously enabled dark mode
- Creates a toggle button on the page
- When clicked:
  - Injects `dark-mode.css` into the page
  - Saves preference to browser storage
  - Button icon changes
- Watches for dynamic content and re-applies CSS as needed

**For detailed explanation, see** [ARCHITECTURE.md](ARCHITECTURE.md)

## 🎨 Customization

### Change Theme Colors

Edit `dark-mode.css` and modify these variables:

```css
:root {
  --dark-bg: #1a1a1a;           /* Main background */
  --dark-surface: #252525;      /* Card/panel background */
  --dark-text: #e0e0e0;         /* Normal text */
  --dark-text-light: #f0f0f0;   /* Headings */
  --dark-text-dim: #888;        /* Dim text */
  --dark-border: #333;          /* Borders */
  --accent-blue: #4a9eff;       /* Links, accents */
  --accent-purple: #7c5fbf;     /* Visited links */
}
```

After editing, reload the extension in `chrome://extensions`.

### Add More Sites

To support other competitive programming sites (LeetCode, AtCoder, etc.):

1. Edit `manifest.json`
2. Add URLs to `content_scripts.matches`:

```json
"matches": [
  "*://codeforces.com/*",
  "*://codeforces.ru/*",
  "*://leetcode.com/*"
]
```

3. Reload the extension

## 🐛 Troubleshooting

### Dark mode doesn't apply
- Make sure you're on **codeforces.com** or **codeforces.ru**
- Reload the page (F5 or Ctrl+R)
- Check browser console (F12 → Console) for errors

### Toggle button not visible
- It should appear in the **top-right corner** of CodeForces pages
- Try reloading the page
- Check if another extension is covering it

### Preferences not saving
- Make sure you have **storage permission** (check in `manifest.json`)
- Try clearing browser cache and reloading
- Check console for errors (F12 → Console)

### Colors look wrong
- Clear browser cache (Ctrl+Shift+Delete)
- Reload the extension (chrome://extensions)
- Verify CSS rules in browser DevTools (F12 → Inspect Element)

## 📋 Browser Compatibility

| Browser | Status |
|---------|--------|
| Chrome | ✅ Fully supported |
| Edge | ✅ Fully supported |
| Brave | ✅ Fully supported |
| Firefox | ⚠️ Requires adaptation (uses WebExtensions API) |
| Safari | ⚠️ Requires adaptation |

## 🔒 Privacy

- **No data collection** — Everything runs locally in your browser
- **No server requests** — Except to fetch CodeForces pages
- **No permissions needed** besides `storage` (to save your preference)
- **Open source** — All code is visible and reviewable

## 📝 Development & Learning

This extension is a great example of:
- **Content Scripts** — Injecting JS into web pages
- **Chrome Storage API** — Persisting user preferences
- **CSS Injection** — Dynamically styling content
- **MutationObserver** — Detecting DOM changes
- **Manifest V3** — Modern extension development

See [ARCHITECTURE.md](ARCHITECTURE.md) for in-depth explanations.

## 🚀 Future Enhancements

- [ ] Add settings page for color customization
- [ ] Add keyboard shortcut (Ctrl+Shift+D to toggle)
- [ ] Support for more sites (LeetCode, AtCoder, etc.)
- [ ] Custom theme presets (dark, darker, sepia, high contrast)
- [ ] Extension icon in Chrome Web Store

## 📄 License

Free to use and modify for personal use. No restrictions.

## 🤝 Contributing

Found a bug or have an idea? Feel free to improve it!

---

**Made with ❤️ for competitive programmers who code at night** 🌙


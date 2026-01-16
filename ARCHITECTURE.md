# CodeForces Dark Mode - Architecture & Explanation

## Overview

This is a **minimal, focused extension** that does one thing: toggle dark mode on CodeForces. No unnecessary files, no background logic needed.

---

## File Structure

```
├── manifest.json          (Extension configuration)
├── content-script.js      (All the dark mode logic)
├── dark-mode.css          (The theme stylesheet)
├── background.js          (Empty - required by Manifest V3)
├── README.md              (User instructions)
└── ARCHITECTURE.md        (This file - explains the code)
```

**Removed files (not needed):**
- ❌ popup.html, popup.js, popup.css — No popup UI needed
- ✅ Everything runs on the page itself

---

## How It Works (Step by Step)

### 1. **Page Load** (User visits `codeforces.com`)

`manifest.json` tells the browser:
```
"content_scripts": [{
  "matches": ["*://codeforces.com/*"],
  "js": ["content-script.js"],
  "run_at": "document_start"
}]
```

**What this means:**
- Run `content-script.js` BEFORE the page fully loads (`document_start`)
- Only on codeforces.com/codeforces.ru domains
- This prevents the "light mode flash" (CSS applies before you see the page)

---

### 2. **Content Script Initializes** (`content-script.js`)

When the page loads, `content-script.js` does this:

**Step 1: Check if user previously enabled dark mode**
```javascript
chrome.storage.local.get(['codeforces-dark-mode'], (result) => {
  const isDarkModeOn = result['codeforces-dark-mode'] || false;
  // ...
});
```
- Reads from `chrome.storage.local` (persists across browser sessions)
- If dark mode was ON before → inject CSS immediately
- If OFF → don't inject anything

**Step 2: Create the toggle button**
```javascript
const button = document.createElement('button');
button.innerHTML = isDarkModeOn ? '☀️' : '🌙';
button.id = 'dark-mode-toggle-btn';
// Position: fixed top-right corner
document.documentElement.appendChild(button);
```
- Circular button with moon (🌙) or sun (☀️) icon
- Located at top-right, fixed position
- Click-ready

**Step 3: Watch for user clicks**
```javascript
button.addEventListener('click', toggleDarkMode);
```

---

### 3. **User Clicks the Toggle Button**

When the user clicks the button:

```javascript
function toggleDarkMode() {
  isDarkModeOn = !isDarkModeOn;
  
  if (isDarkModeOn) {
    injectDarkModeCSS();       // Load the dark-mode.css stylesheet
  } else {
    removeDarkModeCSS();       // Remove the stylesheet
  }
  
  // Save preference for next time
  chrome.storage.local.set({ 'codeforces-dark-mode': isDarkModeOn });
}
```

**What happens:**

**If turning ON:**
1. Fetch `dark-mode.css` from the extension
2. Create a `<style>` tag and insert the CSS into the page
3. Page colors invert to dark theme instantly
4. Save to storage so next visit remembers this preference

**If turning OFF:**
1. Remove the `<style>` tag from the page
2. Colors return to light theme
3. Save state to storage

**Button updates:**
- Icon changes from 🌙 to ☀️ (or vice versa) to show current state

---

### 4. **Handling Dynamic Content** (AJAX/Page Updates)

CodeForces loads content dynamically (e.g., viewing a contest, submitting code).

Problem: The injected CSS might get removed or re-applied.

Solution: **MutationObserver**
```javascript
const observer = new MutationObserver(() => {
  if (isDarkModeOn && !document.getElementById('dark-mode-style')) {
    console.log('CSS was removed, re-injecting...');
    injectDarkModeCSS();
  }
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true
});
```

**What this does:**
- Watches the DOM for any changes
- If dark mode is ON but the CSS got removed → immediately re-inject it
- Prevents the "flicker" effect when navigating pages

---

## File Details

### **manifest.json**

```json
{
  "manifest_version": 3,
  "name": "CodeForces Dark Mode",
  "permissions": ["storage"],
  "background": { "service_worker": "background.js" },
  "content_scripts": [{
    "matches": ["*://codeforces.com/*", "*://codeforces.ru/*"],
    "js": ["content-script.js"],
    "run_at": "document_start"
  }],
  "web_accessible_resources": [{
    "resources": ["dark-mode.css"],
    "matches": ["*://codeforces.com/*", "*://codeforces.ru/*"]
  }]
}
```

**Key parts:**
- `permissions: ["storage"]` → Allow saving dark mode preference
- `content_scripts` → Run JS on CodeForces pages
- `web_accessible_resources` → Allow content script to fetch dark-mode.css

---

### **content-script.js**

This is the **heart** of the extension. It:
1. Loads saved preference on page load
2. Creates the toggle button
3. Handles toggle clicks (inject/remove CSS, save state)
4. Watches for DOM changes and re-applies CSS

~150 lines of code, heavily commented.

---

### **dark-mode.css**

CSS stylesheet with auto-inverted colors:
- Backgrounds: `#fff` → `#1a1a1a`
- Text: `#000` → `#e0e0e0`
- Links: Blue (`#4a9eff`)
- Code blocks: Green text on dark bg
- All with `!important` to override CodeForces' styles

~200 lines of CSS rules.

---

### **background.js**

```javascript
// Empty - Manifest V3 requires this file to exist, but it's not used
console.log('Service worker running');
```

**Why it's empty:**
- Manifest V3 requires a background service worker
- We don't need any background logic (no messaging, no timers, no API calls)
- The extension works entirely from the content script on the page

---

## Data Flow Diagram

```
User visits codeforces.com
         ↓
content-script.js loads (document_start)
         ↓
Check chrome.storage for saved preference
         ↓
         ├─→ If ON → Inject dark-mode.css
         └─→ If OFF → Do nothing
         ↓
Create toggle button (🌙 or ☀️)
         ↓
User clicks button
         ↓
Toggle state: OFF → ON or ON → OFF
         ↓
         ├─→ Inject/remove CSS
         ├─→ Update button icon
         └─→ Save state to chrome.storage
         ↓
MutationObserver watches for DOM changes
         ↓
If dark mode ON but CSS removed
         ↓
Re-inject CSS automatically
```

---

## Why This Design?

| Feature | Why |
|---------|-----|
| **No popup UI** | Dark mode works on the page itself; no need for a popup button |
| **No background.js logic** | Everything happens on the page; no need for background messaging |
| **MutationObserver** | CodeForces uses AJAX; observer prevents CSS from getting lost |
| **document_start** | CSS loads before page renders; prevents light theme flicker |
| **chrome.storage.local** | Saves preference across sessions without server |
| **CSS with !important** | CodeForces might have inline styles; `!important` ensures override |

---

## Testing Checklist

- [ ] Load extension (chrome://extensions → Load unpacked)
- [ ] Visit codeforces.com
- [ ] See toggle button (🌙) in top-right corner
- [ ] Click → dark mode applies (☀️ icon shows)
- [ ] Reload page → dark mode still ON (preference saved)
- [ ] Click → light mode returns (🌙 icon shows)
- [ ] Navigate to different pages → dark mode persists
- [ ] Check console (F12) for any errors

---

## Future Enhancements (Optional)

- Add settings page for color customization
- Add keyboard shortcut (Ctrl+Shift+D to toggle)
- Add to Chrome Web Store
- Support for other competitive programming sites (Codeforces, LeetCode, etc.)

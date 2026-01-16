/**
 * CodeForces Dark Mode - Background Service Worker
 * 
 * This file is required by Manifest V3 but is intentionally minimal.
 * 
 * Why?
 * - Manifest V3 requires a background service worker to be declared in manifest.json
 * - However, all dark mode logic runs in content-script.js on the page itself
 * - No background logic is needed (no messaging, timers, or API calls)
 * - This file just needs to exist and can be completely empty
 * 
 * Best Practice:
 * - Keep service workers as lightweight as possible
 * - They only run when needed to save memory
 * - Ours only runs when the extension is first loaded
 */

console.log('[Dark Mode] Background service worker ready');

// Optional: Log when extension is installed (for debugging)
chrome.runtime.onInstalled.addListener(() => {
  console.log('[Dark Mode] Extension installed successfully');
});


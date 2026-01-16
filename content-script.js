/**
 * CodeForces Dark Mode - Content Script
 * 
 * This script runs on every CodeForces page load.
 * It handles:
 * 1. Loading saved dark mode preference from storage
 * 2. Creating the toggle button (🌙/☀️)
 * 3. Injecting/removing the dark-mode.css stylesheet
 * 4. Watching for dynamic content and re-applying CSS as needed
 * 5. Saving user preference for next visit
 */

(function () {
  // Constants
  const STORAGE_KEY = 'codeforces-dark-mode';
  const STYLE_ID = 'codeforces-dark-mode-style';
  const BUTTON_ID = 'codeforces-dark-mode-toggle';

  // State
  let isDarkModeOn = false;
  let fetchAbortController = null;  // NEW: Track fetch requests to cancel them

  /**
   * Fetch and inject the dark-mode.css stylesheet into the page
   * 
   * How it works:
   * 1. Fetch dark-mode.css from the extension using chrome.runtime.getURL()
   * 2. Create a <style> tag and insert the CSS
   * 3. Set a unique ID so we can find and remove it later
   * 
   * FIX FOR RACE CONDITION:
   * - Uses AbortController to cancel any pending fetches
   * - Checks isDarkModeOn state BEFORE injecting (prevents injection if user toggled off)
   * - Double protection against rapid toggle clicks
   */
  function injectDarkModeCSS() {
    // Prevent duplicate injections
    if (document.getElementById(STYLE_ID)) {
      console.log('[Dark Mode] CSS already injected, skipping');
      return;
    }

    // Abort any previous fetch that might still be in progress
    if (fetchAbortController) {
      fetchAbortController.abort();
      console.log('[Dark Mode] Aborted previous fetch');
    }

    // Create a new abort controller for this fetch
    fetchAbortController = new AbortController();

    fetch(chrome.runtime.getURL('dark-mode.css'), {
      signal: fetchAbortController.signal
    })
      .then(response => response.text())
      .then(css => {
        // CRITICAL: Check if we're still in dark mode before injecting
        // This prevents injecting CSS if the user toggled off while fetch was in progress
        if (!isDarkModeOn) {
          console.log('[Dark Mode] Dark mode was toggled off, skipping CSS injection');
          return;
        }

        const styleTag = document.createElement('style');
        styleTag.id = STYLE_ID;
        styleTag.textContent = css;
        document.documentElement.appendChild(styleTag);
        console.log('[Dark Mode] CSS injected successfully');
      })
      .catch(err => {
        // Distinguish between abort (user toggled off) and actual errors
        if (err.name === 'AbortError') {
          console.log('[Dark Mode] CSS fetch was aborted (user toggled off)');
        } else {
          console.error('[Dark Mode] Failed to load CSS:', err);
        }
      });
  }

  /**
   * Remove the dark-mode.css stylesheet from the page
   * 
   * Finds the <style> tag by ID and removes it from the DOM
   */
  function removeDarkModeCSS() {
    const styleTag = document.getElementById(STYLE_ID);
    if (styleTag) {
      styleTag.remove();
      console.log('[Dark Mode] CSS removed');
    }
  }

  /**
   * Update the toggle button appearance based on current state
   * 
   * Icon: 🌙 (moon) = dark mode OFF, ☀️ (sun) = dark mode ON
   */
  function updateToggleButton() {
    const button = document.getElementById(BUTTON_ID);
    if (!button) return;

    button.innerHTML = isDarkModeOn ? '☀️' : '🌙';
    button.title = isDarkModeOn
      ? 'Disable Dark Mode'
      : 'Enable Dark Mode';
  }

  /**
   * Main toggle function
   * 
   * Called when user clicks the button.
   * Steps:
   * 1. Flip the state (ON → OFF or OFF → ON)
   * 2. Inject or remove CSS based on new state
   * 3. Update button appearance
   * 4. Save preference to chrome.storage
   */
  function toggleDarkMode() {
    isDarkModeOn = !isDarkModeOn;
    console.log('[Dark Mode] Toggled to:', isDarkModeOn ? 'ON' : 'OFF');

    if (isDarkModeOn) {
      injectDarkModeCSS();
    } else {
      removeDarkModeCSS();
    }

    updateToggleButton();

    // Persist preference for next page load
    chrome.storage.local.set(
      { [STORAGE_KEY]: isDarkModeOn },
      () => {
        console.log('[Dark Mode] Preference saved:', isDarkModeOn);
      }
    );
  }

  /**
   * Create and inject the toggle button
   * 
   * Button properties:
   * - Fixed position in top-right corner
   * - Circular shape (45x45px)
   * - Blue border, dark background
   * - Hover effects (scale, color change)
   * - Click listener to toggle dark mode
   */
  function createToggleButton() {
    // Prevent duplicate buttons
    if (document.getElementById(BUTTON_ID)) {
      console.log('[Dark Mode] Button already exists');
      return;
    }

    const button = document.createElement('button');
    button.id = BUTTON_ID;
    button.innerHTML = isDarkModeOn ? '☀️' : '🌙';
    button.title = isDarkModeOn ? 'Disable Dark Mode' : 'Enable Dark Mode';

    // Styling
    button.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      width: 45px;
      height: 45px;
      border-radius: 50%;
      border: 2px solid #4a9eff;
      background-color: #2d3748;
      color: #e0e0e0;
      font-size: 20px;
      cursor: pointer;
      z-index: 2147483647;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
      font-family: Arial, sans-serif;
      padding: 0;
    `;

    // Hover effects
    button.addEventListener('mouseover', function () {
      this.style.backgroundColor = '#4a9eff';
      this.style.color = '#fff';
      this.style.transform = 'scale(1.1)';
    });

    button.addEventListener('mouseout', function () {
      this.style.backgroundColor = '#2d3748';
      this.style.color = '#e0e0e0';
      this.style.transform = 'scale(1)';
    });

    // Click listener
    button.addEventListener('click', toggleDarkMode);

    // Insert into page
    document.documentElement.appendChild(button);
    console.log('[Dark Mode] Button created');
  }

  /**
   * Load user's saved dark mode preference from storage
   * 
   * Called on page load.
   * Steps:
   * 1. Read from chrome.storage.local
   * 2. If preference is ON, inject CSS immediately
   * 3. Create toggle button
   * 4. Set button icon based on current state
   */
  function loadSavedPreference() {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      isDarkModeOn = result[STORAGE_KEY] || false;
      console.log('[Dark Mode] Loaded preference:', isDarkModeOn ? 'ON' : 'OFF');

      // If user had dark mode ON before, inject it immediately
      if (isDarkModeOn) {
        injectDarkModeCSS();
      }

      // Create and show the toggle button
      createToggleButton();
      updateToggleButton();
    });
  }

  /**
   * Watch for dynamic content changes (AJAX page loads)
   * 
   * Problem: CodeForces loads content dynamically. Sometimes the injected CSS
   * might get removed or the DOM might be rebuilt.
   * 
   * Solution: Use MutationObserver to watch the DOM tree for any changes.
   * If dark mode is ON but the CSS is missing, re-inject it immediately.
   * 
   * This prevents the "flicker" effect when navigating between pages.
   */
  function setupMutationObserver() {
    const observer = new MutationObserver(() => {
      // Only act if dark mode is currently ON
      if (isDarkModeOn) {
        // Check if CSS is still in the DOM
        if (!document.getElementById(STYLE_ID)) {
          console.log('[Dark Mode] CSS was removed, re-injecting...');
          injectDarkModeCSS();
        }
      }
    });

    // Watch the entire document tree for changes
    observer.observe(document.documentElement, {
      childList: true,      // Watch for added/removed child nodes
      subtree: true,        // Watch all descendants, not just direct children
      // Note: We don't need to watch attributes/text because we're just
      // checking if our <style> tag exists
    });

    console.log('[Dark Mode] Mutation observer set up');
  }

  /**
   * Initialize the extension
   * 
   * Called when the content script first loads (document_start).
   * Steps:
   * 1. Load saved preference
   * 2. Set up watcher for dynamic content
   */
  function initialize() {
    console.log('[Dark Mode] Content script initializing...');
    loadSavedPreference();
    setupMutationObserver();
  }

  // Start the extension
  if (document.readyState === 'loading') {
    // Page is still loading, wait for DOM ready
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    // DOM already loaded (unlikely with document_start, but safe)
    initialize();
  }
})();

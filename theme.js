// Light / dark mode: follows the device until the user picks one, then remembers it.
(() => {
  const KEY = "frame-theme";
  const root = document.documentElement;
  const system = window.matchMedia("(prefers-color-scheme: dark)");

  // Storage can be blocked (some private modes), so never let it break the page.
  const load = () => {
    try { return localStorage.getItem(KEY); } catch { return null; }
  };
  const save = theme => {
    try { localStorage.setItem(KEY, theme); } catch { /* ignore */ }
  };

  function apply(theme) {
    root.dataset.theme = theme;

    document.querySelector('meta[name="theme-color"]').content =
      theme === "dark" ? "#12151c" : "#f5f6f8";

    const button = document.getElementById("themeToggle");
    if (!button) return;

    button.textContent = theme === "dark" ? "☀ Light" : "☾ Dark";
    button.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );
  }

  const preferred = () => load() || (system.matches ? "dark" : "light");

  apply(preferred());

  document.addEventListener("DOMContentLoaded", () => {
    apply(preferred());

    document.getElementById("themeToggle").onclick = () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      save(next);

      // Cross-fade the whole page where the browser supports it.
      if (document.startViewTransition) {
        document.startViewTransition(() => apply(next));
      } else {
        apply(next);
      }
    };
  });

  system.addEventListener("change", () => apply(preferred()));
})();

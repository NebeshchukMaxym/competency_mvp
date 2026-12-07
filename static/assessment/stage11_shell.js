/* Stage 11: accessible navigation and a persisted light/dark theme. */
(function () {
  "use strict";
  const root = document.documentElement;
  const shell = document.querySelector(".app-shell");
  const themeButton = document.querySelector("[data-theme-toggle]");
  const menuButton = document.querySelector("[data-sidebar-toggle]");
  const sidebar = document.querySelector(".app-sidebar");
  if (!shell) return;
  const setTheme = (theme) => {
    const dark = theme === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    if (themeButton) {
      themeButton.setAttribute("aria-pressed", String(dark));
      themeButton.setAttribute("aria-label", dark ? "Увімкнути світлу тему" : "Увімкнути темну тему");
      const icon = themeButton.querySelector(".theme-symbol");
      const text = themeButton.querySelector(".theme-text");
      if (icon) icon.textContent = dark ? "☀" : "☾";
      if (text) text.textContent = dark ? "Світла тема" : "Темна тема";
    }
    document.dispatchEvent(new CustomEvent("competency:themechange"));
  };
  setTheme(root.dataset.theme === "dark" ? "dark" : "light");
  if (themeButton) themeButton.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    setTheme(next);
    try { localStorage.setItem("competency-theme", next); } catch (error) { /* still switch theme */ }
  });
  const closeMenu = (restoreFocus = false) => {
    shell.classList.remove("sidebar-open");
    if (menuButton) menuButton.setAttribute("aria-expanded", "false");
    if (restoreFocus && menuButton) menuButton.focus();
  };
  if (menuButton) menuButton.addEventListener("click", () => {
    const open = shell.classList.toggle("sidebar-open");
    menuButton.setAttribute("aria-expanded", String(open));
    if (open) { const closeButton = sidebar && sidebar.querySelector(".sidebar-close"); if (closeButton) closeButton.focus(); }
  });
  document.querySelectorAll("[data-sidebar-close]").forEach(button => button.addEventListener("click", () => closeMenu(true)));
  if (sidebar) sidebar.querySelectorAll("a").forEach(link => link.addEventListener("click", () => closeMenu()));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && shell.classList.contains("sidebar-open")) closeMenu(true);
  });
  window.addEventListener("resize", () => { if (window.innerWidth > 920) closeMenu(); });
})();

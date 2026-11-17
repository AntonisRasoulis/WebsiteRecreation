/*
 * Light or dark mode, set before the page is drawn so it never flashes.
 * Same rule as the real site: a choice saved by the moon/sun button
 * (localStorage "theme") wins; otherwise follow the device's setting.
 */
(function () {
  var d = document.documentElement;
  var theme = null;
  try {
    theme = localStorage.getItem("theme");
  } catch (e) {}
  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  d.classList.remove("light", "dark");
  d.classList.add(theme);
  d.style.colorScheme = theme;
})();

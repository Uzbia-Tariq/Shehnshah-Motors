(function () {

  const savedTheme = localStorage.getItem("shehnshah-theme");

  const systemTheme = window.matchMedia(
    "(prefers-color-scheme: dark)"
  ).matches
    ? "dark"
    : "light";

  const theme = savedTheme || systemTheme;

  document.documentElement.setAttribute("data-theme", theme);

})();


function toggleTheme() {

  const currentTheme =
    document.documentElement.getAttribute("data-theme");

  const newTheme =
    currentTheme === "dark" ? "light" : "dark";

  document.documentElement.setAttribute(
    "data-theme",
    newTheme
  );

  localStorage.setItem(
    "shehnshah-theme",
    newTheme
  );

}
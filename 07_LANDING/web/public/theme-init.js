(function () {
  try {
    var key = "sih26236-theme";
    var stored = localStorage.getItem(key);
    var theme = stored === "light" || stored === "dark" ? stored : "light";
    var root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
  } catch (error) {
    // Theme initialization is best effort when storage is unavailable.
  }
})();

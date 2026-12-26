const wordmark = document.querySelector(".site-title");
let wordmarkTimer;

function updateWordmark() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const christmas = (month === 12 && day >= 12) || (month === 1 && day < 4);
  wordmark.classList.toggle("christmas", christmas);

  const midnight = new Date(now.getFullYear(), now.getMonth(), day + 1);
  clearTimeout(wordmarkTimer);
  wordmarkTimer = setTimeout(updateWordmark, midnight - now);
}

if (wordmark) {
  updateWordmark();
  window.addEventListener("pageshow", updateWordmark);
}

const themePicker = document.querySelector("#theme-picker");
const themes = [
  { name: "Auto", icon: "◐" },
  { name: "Light", icon: "☀︎" },
  { name: "Dark", icon: "☾" }
];
let index = 0;

function applyTheme() {
  const current = themes[index];
  const next = themes[(index + 1) % themes.length];
  document.documentElement.dataset.theme = current.name.toLowerCase();
  themePicker.textContent = current.icon;
  themePicker.title = `Theme: ${current.name}. Switch to ${next.name}.`;
  themePicker.setAttribute("aria-label", themePicker.title);
}

try {
  const saved = localStorage.getItem("imarc-theme");
  const savedIndex = themes.findIndex(theme => theme.name.toLowerCase() === saved);
  if (savedIndex !== -1) index = savedIndex;
} catch {
  // The selector still works when browser storage is unavailable.
}

applyTheme();
themePicker.hidden = false;
themePicker.addEventListener("click", () => {
  index = (index + 1) % themes.length;
  applyTheme();
  try {
    localStorage.setItem("imarc-theme", document.documentElement.dataset.theme);
  } catch {
    // Keep the choice for this page only.
  }
});

const screens = [...document.querySelectorAll(".screen")];
const navButtons = [...document.querySelectorAll(".nav-button")];
const navTargets = [...document.querySelectorAll(".nav-target")];

const placeholders = {
  memos: {
    title: "MEMOS",
    body: "Noise, brake feel, shifting notes, and unresolved inspection items will live here.",
    icon: "notebook-tabs",
  },
  settings: {
    title: "SETTINGS",
    body: "Profile, bikes, Strava, notification rules, and appearance controls will live here.",
    icon: "settings",
  },
};

function renderPlaceholder(target) {
  let screen = document.querySelector(`[data-screen="${target}"]`);
  if (screen) return screen;

  const data = placeholders[target];
  if (!data) return null;

  screen = document.createElement("section");
  screen.className = "screen";
  screen.dataset.screen = target;
  screen.innerHTML = `
    <header class="topbar">
      <div>
        <h1>${data.title}</h1>
        <p>BIKE HANGAR</p>
      </div>
      <button class="icon-button" aria-label="${data.title}">
        <i data-lucide="${data.icon}"></i>
      </button>
    </header>
    <article class="task-card scheduled placeholder-card">
      <i data-lucide="${data.icon}"></i>
      <div>
        <h3>${data.title}</h3>
        <p>${data.body}</p>
        <small>MVP placeholder</small>
      </div>
    </article>
  `;

  document.querySelector(".phone").insertBefore(screen, document.querySelector(".bottom-nav"));
  screens.push(screen);
  window.lucide?.createIcons();
  return screen;
}

function setActiveScreen(target) {
  const nextScreen = document.querySelector(`[data-screen="${target}"]`) || renderPlaceholder(target);
  if (!nextScreen) return;

  screens.forEach((screen) => {
    screen.classList.toggle("active", screen === nextScreen);
    if (screen === nextScreen) screen.scrollTop = 0;
  });

  navButtons.forEach((button) => {
    const activeTarget = target === "detail" ? "garage" : target === "entry" ? "rides" : target;
    button.classList.toggle("active", button.dataset.target === activeTarget);
  });
}

navButtons.forEach((button) => {
  button.addEventListener("click", () => setActiveScreen(button.dataset.target));
});

navTargets.forEach((button) => {
  button.addEventListener("click", () => setActiveScreen(button.dataset.target));
});

document.querySelectorAll(".condition").forEach((button) => {
  button.addEventListener("click", () => button.classList.toggle("active"));
});

window.addEventListener("DOMContentLoaded", () => {
  window.lucide?.createIcons();
});

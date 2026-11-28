const api = globalThis.browser ?? globalThis.chrome;

const DEFAULTS = {
  thumbnails: true, titles: true, promos: true, posts: true,
  sidebar: true, playables: true, survey: true, memberships: true,
};

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("cy-theme", theme);
  document.querySelectorAll(".theme button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.theme === theme));
  });
}

// instant, from the local mirror
setTheme(localStorage.getItem("cy-theme") || "auto");

// then the saved settings
api.storage.local.get({ ...DEFAULTS, theme: "auto" }).then((saved) => {
  setTheme(saved.theme);

  document.querySelectorAll("input[data-key]").forEach((box) => {
    box.checked = saved[box.dataset.key];
    box.addEventListener("change", () => {
      api.storage.local.set({ [box.dataset.key]: box.checked });
    });
  });
});

document.querySelectorAll(".theme button").forEach((b) => {
  b.addEventListener("click", () => {
    setTheme(b.dataset.theme);
    api.storage.local.set({ theme: b.dataset.theme });
  });
});